param(
  [int]$Port = 8080
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Add-Type -ReferencedAssemblies @('System.Web.Extensions') -TypeDefinition @"
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Threading;
using System.Web.Script.Serialization;

public class CoopHttpServer {
    private readonly string _root;
    private readonly int _port;
    private readonly string _lanIp;
    private readonly TcpListener _listener;
    private readonly object _lock = new object();
    private readonly Dictionary<string, RoomState> _rooms = new Dictionary<string, RoomState>();
    private readonly Random _rng = new Random();
    private volatile bool _running = true;

    private static readonly Dictionary<string, string> MimeTypes = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase) {
        { ".html", "text/html; charset=utf-8" },
        { ".css",  "text/css; charset=utf-8" },
        { ".js",   "application/javascript; charset=utf-8" },
        { ".json", "application/json; charset=utf-8" },
        { ".svg",  "image/svg+xml" },
        { ".png",  "image/png" },
        { ".jpg",  "image/jpeg" },
        { ".ico",  "image/x-icon" }
    };

    private class PlayerEntry {
        public string id;
        public string name;
        public string heroId;
        public string role;
        public string team = "red";
        public string mapVote = "";
        public long joinedAt;
        public long lastSeen;
        public object state;
    }

    private class EventEntry {
        public int seq;
        public string fromId;
        public string name;
        public string heroId;
        public object data;
    }

    private class RoomState {
        public string code;
        public string hostId;
        public string allyHeroId;
        public string gameMode = "coop";
        public int redSize = 5;
        public int blueSize = 5;
        public string selectedMap = "east_sea";
        public long createdAt;
        public int seq;
        public object world;
        public List<EventEntry> events = new List<EventEntry>();
        public Dictionary<string, PlayerEntry> players = new Dictionary<string, PlayerEntry>();
    }

    private static Dictionary<string, int> TallyMapVotes(RoomState room) {
        var counts = new Dictionary<string, int> {
            { "east_sea", 0 }, { "volcano", 0 }, { "glacier", 0 }, { "desert", 0 }
        };
        foreach (var pl in room.players.Values) {
            if (!string.IsNullOrEmpty(pl.mapVote) && counts.ContainsKey(pl.mapVote)) {
                counts[pl.mapVote]++;
            }
        }
        int best = 0;
        string winner = room.selectedMap;
        foreach (var kv in counts) {
            if (kv.Value > best) {
                best = kv.Value;
                winner = kv.Key;
            }
        }
        if (best > 0) room.selectedMap = winner;
        return counts;
    }

    private static int GetIntClamped(Dictionary<string, object> dict, string key, int fallback, int minV, int maxV) {
        if (dict == null || !dict.ContainsKey(key) || dict[key] == null) return fallback;
        int val;
        if (int.TryParse(Convert.ToString(dict[key]), out val)) {
            if (val < minV) return minV;
            if (val > maxV) return maxV;
            return val;
        }
        return fallback;
    }

    public CoopHttpServer(string root, int port, string lanIp) {
        _root = Path.GetFullPath(root);
        _port = port;
        _lanIp = lanIp;
        // DualMode listens on BOTH IPv6 (::1) and IPv4 (127.0.0.1 + LAN IP)!
        _listener = TcpListener.Create(port);
    }

    public void Run() {
        _listener.Start(64);
        Console.WriteLine("=========================================================");
        Console.WriteLine(" Legends Arena 3D Co-op Server running (Dual-Stack MT)!");
        Console.WriteLine(" Local URL : http://localhost:" + _port + "/");
        Console.WriteLine(" LAN URL   : http://" + _lanIp + ":" + _port + "/");
        Console.WriteLine("=========================================================");

        while (_running) {
            try {
                TcpClient client = _listener.AcceptTcpClient();
                ThreadPool.QueueUserWorkItem(_ => HandleClient(client));
            } catch (SocketException) {
                if (!_running) break;
            } catch (Exception) {
                // Continue accepting
            }
        }
    }

    public void Stop() {
        _running = false;
        try { _listener.Stop(); } catch { }
    }

    private static long NowMs() {
        return DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
    }

    private string NewRoomCode() {
        const string chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        char[] c = new char[6];
        for (int i = 0; i < 6; i++) c[i] = chars[_rng.Next(chars.Length)];
        return new string(c);
    }

    private static string NewPlayerId() {
        return "p_" + Guid.NewGuid().ToString("N").Substring(0, 10);
    }

    private static string SanitizeCode(string raw) {
        if (string.IsNullOrWhiteSpace(raw)) return "";
        StringBuilder sb = new StringBuilder();
        foreach (char ch in raw.Trim().ToUpperInvariant()) {
            if ((ch >= 'A' && ch <= 'Z') || (ch >= '0' && ch <= '9')) {
                sb.Append(ch);
                if (sb.Length >= 8) break;
            }
        }
        return sb.ToString();
    }

    private static string GetStr(Dictionary<string, object> dict, string key, string fallback) {
        if (dict == null || !dict.ContainsKey(key) || dict[key] == null) return fallback;
        string s = Convert.ToString(dict[key]);
        return string.IsNullOrWhiteSpace(s) ? fallback : s;
    }

    private void PruneRoom(RoomState room, long nowMs) {
        var stale = room.players.Values.Where(p => (nowMs - p.lastSeen) > 10000).Select(p => p.id).ToList();
        foreach (string id in stale) room.players.Remove(id);
        if (room.players.Count > 0 && !room.players.ContainsKey(room.hostId)) {
            var next = room.players.Values.OrderBy(p => p.joinedAt).FirstOrDefault();
            if (next != null) room.hostId = next.id;
        }
    }

    private void HandleClient(TcpClient client) {
        try {
            client.NoDelay = true;
            client.ReceiveTimeout = 3000;
            client.SendTimeout = 3000;
            using (client)
            using (NetworkStream stream = client.GetStream()) {
                byte[] buf = new byte[16384];
                using (MemoryStream ms = new MemoryStream()) {
                    int headerEnd = -1;
                    while (headerEnd < 0 && ms.Length < 65536) {
                        int n = stream.Read(buf, 0, buf.Length);
                        if (n <= 0) return;
                        ms.Write(buf, 0, n);
                        byte[] arr = ms.ToArray();
                        int start = Math.Max(0, arr.Length - n - 3);
                        for (int i = start; i <= arr.Length - 4; i++) {
                            if (arr[i] == 13 && arr[i + 1] == 10 && arr[i + 2] == 13 && arr[i + 3] == 10) {
                                headerEnd = i + 4;
                                break;
                            }
                        }
                    }
                    if (headerEnd < 0) return;

                    byte[] allBytes = ms.ToArray();
                    string headerStr = Encoding.ASCII.GetString(allBytes, 0, headerEnd);
                    string[] lines = headerStr.Split(new[] { "\r\n" }, StringSplitOptions.None);
                    if (lines.Length == 0) return;
                    string[] parts = lines[0].Split(' ');
                    if (parts.Length < 2) return;

                    string method = parts[0].ToUpperInvariant();
                    string rawTarget = parts[1];
                    int qIdx = rawTarget.IndexOf('?');
                    string pathOnly = qIdx >= 0 ? rawTarget.Substring(0, qIdx) : rawTarget;

                    int contentLength = 0;
                    for (int li = 1; li < lines.Length; li++) {
                        int colon = lines[li].IndexOf(':');
                        if (colon > 0) {
                            string hName = lines[li].Substring(0, colon).Trim();
                            if (hName.Equals("Content-Length", StringComparison.OrdinalIgnoreCase)) {
                                int.TryParse(lines[li].Substring(colon + 1).Trim(), out contentLength);
                                break;
                            }
                        }
                    }

                    int haveBody = allBytes.Length - headerEnd;
                    if (contentLength > haveBody && contentLength <= 524288) {
                        while ((ms.Length - headerEnd) < contentLength) {
                            int rem = contentLength - (int)(ms.Length - headerEnd);
                            int n = stream.Read(buf, 0, Math.Min(buf.Length, rem));
                            if (n <= 0) break;
                            ms.Write(buf, 0, n);
                        }
                        allBytes = ms.ToArray();
                    }

                    string bodyStr = "";
                    if (contentLength > 0 && allBytes.Length >= headerEnd + contentLength) {
                        bodyStr = Encoding.UTF8.GetString(allBytes, headerEnd, contentLength);
                    }

                    if (method == "OPTIONS") {
                        SendResponse(stream, 204, "No Content", "text/plain", new byte[0]);
                        return;
                    }

                    if (pathOnly.StartsWith("/api/")) {
                        HandleApi(stream, method, pathOnly, bodyStr);
                        return;
                    }

                    ServeStatic(stream, pathOnly);
                }
            }
        } catch {
            // Resilient against client disconnects / preconnect timeouts
        }
    }

    private void HandleApi(NetworkStream stream, string method, string pathOnly, string bodyStr) {
        var ser = new JavaScriptSerializer();
        ser.MaxJsonLength = 4 * 1024 * 1024;
        Dictionary<string, object> payload = null;
        if (!string.IsNullOrWhiteSpace(bodyStr)) {
            try { payload = ser.Deserialize<Dictionary<string, object>>(bodyStr); } catch { }
        }

        if (pathOnly == "/api/info") {
            SendJson(stream, ser, new Dictionary<string, object> {
                { "ok", true },
                { "lanIp", _lanIp },
                { "port", _port },
                { "lanUrl", "http://" + _lanIp + ":" + _port + "/" },
                { "localUrl", "http://localhost:" + _port + "/" }
            });
            return;
        }

        if (pathOnly == "/api/room/create" && method == "POST") {
            long nowMs = NowMs();
            string code;
            string pidNew = NewPlayerId();
            string pName = GetStr(payload, "name", "Host");
            string hId = GetStr(payload, "heroId", "nezha");
            string aId = GetStr(payload, "allyHeroId", "aobing");
            string customCode = SanitizeCode(GetStr(payload, "room", ""));

            lock (_lock) {
                var dead = new List<string>();
                foreach (var kv in _rooms) {
                    PruneRoom(kv.Value, nowMs);
                    if (kv.Value.players.Count == 0 && (nowMs - kv.Value.createdAt) > 900000) {
                        dead.Add(kv.Key);
                    }
                }
                foreach (string rk in dead) _rooms.Remove(rk);

                if (customCode.Length >= 3 && !_rooms.ContainsKey(customCode)) {
                    code = customCode;
                } else {
                    code = NewRoomCode();
                    while (_rooms.ContainsKey(code)) code = NewRoomCode();
                }

                var room = new RoomState {
                    code = code,
                    hostId = pidNew,
                    allyHeroId = aId,
                    gameMode = GetStr(payload, "gameMode", "coop"),
                    redSize = GetIntClamped(payload, "redSize", 5, 1, 99),
                    blueSize = GetIntClamped(payload, "blueSize", 5, 1, 99),
                    selectedMap = GetStr(payload, "selectedMap", "east_sea"),
                    createdAt = nowMs,
                    seq = 0
                };
                room.players[pidNew] = new PlayerEntry {
                    id = pidNew,
                    name = pName,
                    heroId = hId,
                    role = "host",
                    team = GetStr(payload, "team", "red"),
                    mapVote = GetStr(payload, "mapVote", room.selectedMap),
                    joinedAt = nowMs,
                    lastSeen = nowMs
                };
                _rooms[code] = room;
            }

            SendJson(stream, ser, new Dictionary<string, object> {
                { "ok", true },
                { "room", code },
                { "playerId", pidNew },
                { "role", "host" },
                { "lanUrl", "http://" + _lanIp + ":" + _port + "/?room=" + code },
                { "localUrl", "http://localhost:" + _port + "/?room=" + code }
            });
            return;
        }

        if (pathOnly == "/api/room/join" && method == "POST") {
            long nowMs = NowMs();
            string code = SanitizeCode(GetStr(payload, "room", ""));
            lock (_lock) {
                if (string.IsNullOrEmpty(code) || !_rooms.ContainsKey(code)) {
                    SendJson(stream, ser, new Dictionary<string, object> {
                        { "ok", false },
                        { "error", "Room not found" }
                    });
                    return;
                }
                RoomState room = _rooms[code];
                PruneRoom(room, nowMs);
                string pidNew = NewPlayerId();
                string pName = GetStr(payload, "name", "Hero #" + (room.players.Count + 1));
                string hId = GetStr(payload, "heroId", "thor");
                string role = room.players.Count == 0 ? "host" : "guest";
                if (role == "host") room.hostId = pidNew;

                string defTeam = (room.gameMode == "pvp" && room.players.Count % 2 == 1) ? "blue" : "red";
                room.players[pidNew] = new PlayerEntry {
                    id = pidNew,
                    name = pName,
                    heroId = hId,
                    role = role,
                    team = GetStr(payload, "team", defTeam),
                    mapVote = GetStr(payload, "mapVote", ""),
                    joinedAt = nowMs,
                    lastSeen = nowMs
                };
                var votes = TallyMapVotes(room);

                SendJson(stream, ser, new Dictionary<string, object> {
                    { "ok", true },
                    { "room", code },
                    { "playerId", pidNew },
                    { "role", role },
                    { "team", room.players[pidNew].team },
                    { "seq", room.seq },
                    { "allyHeroId", room.allyHeroId },
                    { "gameMode", room.gameMode },
                    { "redSize", room.redSize },
                    { "blueSize", room.blueSize },
                    { "selectedMap", room.selectedMap },
                    { "mapVotes", votes },
                    { "teamCount", room.players.Count }
                });
                return;
            }
        }

        if (pathOnly == "/api/room/settings" && method == "POST") {
            long nowMs = NowMs();
            string code = SanitizeCode(GetStr(payload, "room", ""));
            string pidCur = GetStr(payload, "playerId", "");
            lock (_lock) {
                if (string.IsNullOrEmpty(code) || !_rooms.ContainsKey(code)) {
                    SendJson(stream, ser, new Dictionary<string, object> { { "ok", false }, { "error", "Room not found" } });
                    return;
                }
                RoomState room = _rooms[code];
                PruneRoom(room, nowMs);
                if (room.players.ContainsKey(pidCur)) {
                    var pl = room.players[pidCur];
                    pl.lastSeen = nowMs;
                    if (payload != null && payload.ContainsKey("team")) {
                        string tm = GetStr(payload, "team", pl.team);
                        if (tm == "red" || tm == "blue") pl.team = tm;
                    }
                    if (payload != null && payload.ContainsKey("mapVote")) {
                        pl.mapVote = GetStr(payload, "mapVote", pl.mapVote);
                    }
                    if (room.hostId == pidCur) {
                        if (payload != null && payload.ContainsKey("gameMode")) {
                            string gm = GetStr(payload, "gameMode", room.gameMode);
                            if (gm == "coop" || gm == "pvp") room.gameMode = gm;
                        }
                        if (payload != null && payload.ContainsKey("redSize")) {
                            room.redSize = GetIntClamped(payload, "redSize", room.redSize, 1, 99);
                        }
                        if (payload != null && payload.ContainsKey("blueSize")) {
                            room.blueSize = GetIntClamped(payload, "blueSize", room.blueSize, 1, 99);
                        }
                    }
                }
                var votes = TallyMapVotes(room);
                SendJson(stream, ser, new Dictionary<string, object> {
                    { "ok", true },
                    { "gameMode", room.gameMode },
                    { "redSize", room.redSize },
                    { "blueSize", room.blueSize },
                    { "selectedMap", room.selectedMap },
                    { "mapVotes", votes }
                });
                return;
            }
        }

        if (pathOnly == "/api/room/leave" && method == "POST") {
            long nowMs = NowMs();
            string code = SanitizeCode(GetStr(payload, "room", ""));
            string pidCur = GetStr(payload, "playerId", "");
            lock (_lock) {
                if (!string.IsNullOrEmpty(code) && _rooms.ContainsKey(code)) {
                    RoomState room = _rooms[code];
                    if (!string.IsNullOrEmpty(pidCur) && room.players.ContainsKey(pidCur)) {
                        room.players.Remove(pidCur);
                    }
                    PruneRoom(room, nowMs);
                    if (room.players.Count == 0) {
                        _rooms.Remove(code);
                    }
                }
            }
            SendJson(stream, ser, new Dictionary<string, object> { { "ok", true } });
            return;
        }

        if (pathOnly == "/api/room/sync" && method == "POST") {
            long nowMs = NowMs();
            string code = SanitizeCode(GetStr(payload, "room", ""));
            string pidCur = GetStr(payload, "playerId", "");

            lock (_lock) {
                if (string.IsNullOrEmpty(code) || !_rooms.ContainsKey(code)) {
                    SendJson(stream, ser, new Dictionary<string, object> {
                        { "ok", false },
                        { "error", "Room closed" }
                    });
                    return;
                }
                RoomState room = _rooms[code];
                PruneRoom(room, nowMs);

                if (!room.players.ContainsKey(pidCur)) {
                    string roleRe = room.players.Count == 0 ? "host" : "guest";
                    if (roleRe == "host") room.hostId = pidCur;
                    room.players[pidCur] = new PlayerEntry {
                        id = pidCur,
                        name = GetStr(payload, "name", "Teammate"),
                        heroId = GetStr(payload, "heroId", "thor"),
                        role = roleRe,
                        joinedAt = nowMs,
                        lastSeen = nowMs
                    };
                }

                PlayerEntry me = room.players[pidCur];
                me.lastSeen = nowMs;
                me.name = GetStr(payload, "name", me.name);
                me.heroId = GetStr(payload, "heroId", me.heroId);
                if (payload != null && payload.ContainsKey("team")) {
                    string tm = GetStr(payload, "team", me.team);
                    if (tm == "red" || tm == "blue") me.team = tm;
                }
                if (payload != null && payload.ContainsKey("mapVote")) {
                    string mv = GetStr(payload, "mapVote", "");
                    if (!string.IsNullOrEmpty(mv)) me.mapVote = mv;
                }
                if (payload != null && payload.ContainsKey("player") && payload["player"] != null) {
                    me.state = payload["player"];
                }

                bool isHost = (room.hostId == pidCur);
                me.role = isHost ? "host" : "guest";
                if (isHost && payload != null) {
                    if (payload.ContainsKey("gameMode")) {
                        string gm = GetStr(payload, "gameMode", room.gameMode);
                        if (gm == "coop" || gm == "pvp") room.gameMode = gm;
                    }
                    if (payload.ContainsKey("redSize")) room.redSize = GetIntClamped(payload, "redSize", room.redSize, 1, 99);
                    if (payload.ContainsKey("blueSize")) room.blueSize = GetIntClamped(payload, "blueSize", room.blueSize, 1, 99);
                }
                var mapVotes = TallyMapVotes(room);

                if (isHost && payload != null && payload.ContainsKey("world") && payload["world"] != null) {
                    room.world = payload["world"];
                    var wDict = room.world as Dictionary<string, object>;
                    if (wDict != null && wDict.ContainsKey("ally")) {
                        var aDict = wDict["ally"] as Dictionary<string, object>;
                        if (aDict != null && aDict.ContainsKey("heroId") && aDict["heroId"] != null) {
                            room.allyHeroId = Convert.ToString(aDict["heroId"]);
                        }
                    }
                }

                if (payload != null && payload.ContainsKey("events")) {
                    System.Collections.IEnumerable evList = payload["events"] as System.Collections.IEnumerable;
                    if (evList != null) {
                        foreach (object ev in evList) {
                            room.seq++;
                            room.events.Add(new EventEntry {
                                seq = room.seq,
                                fromId = pidCur,
                                name = me.name,
                                heroId = me.heroId,
                                data = ev
                            });
                        }
                        if (room.events.Count > 180) {
                            room.events.RemoveRange(0, room.events.Count - 180);
                        }
                    }
                }

                int sinceSeq = room.seq;
                if (payload != null && payload.ContainsKey("sinceSeq") && payload["sinceSeq"] != null) {
                    int.TryParse(Convert.ToString(payload["sinceSeq"]), out sinceSeq);
                }

                var outEvents = new List<object>();
                foreach (var e in room.events) {
                    if (e.seq > sinceSeq && e.fromId != pidCur) {
                        outEvents.Add(new Dictionary<string, object> {
                            { "seq", e.seq },
                            { "fromId", e.fromId },
                            { "name", e.name },
                            { "heroId", e.heroId },
                            { "data", e.data }
                        });
                    }
                }

                var teammates = new List<object>();
                foreach (var kv in room.players) {
                    if (kv.Key == pidCur) continue;
                    var pl = kv.Value;
                    teammates.Add(new Dictionary<string, object> {
                        { "id", pl.id },
                        { "name", pl.name },
                        { "heroId", pl.heroId },
                        { "role", room.hostId == pl.id ? "host" : "guest" },
                        { "team", pl.team },
                        { "mapVote", pl.mapVote },
                        { "state", pl.state }
                    });
                }

                SendJson(stream, ser, new Dictionary<string, object> {
                    { "ok", true },
                    { "room", code },
                    { "role", me.role },
                    { "team", me.team },
                    { "gameMode", room.gameMode },
                    { "redSize", room.redSize },
                    { "blueSize", room.blueSize },
                    { "selectedMap", room.selectedMap },
                    { "mapVotes", mapVotes },
                    { "nextSeq", room.seq },
                    { "teammates", teammates },
                    { "events", outEvents },
                    { "world", isHost ? null : room.world }
                });
                return;
            }
        }

        SendResponse(stream, 404, "Not Found", "application/json; charset=utf-8", Encoding.UTF8.GetBytes("{\"ok\":false,\"error\":\"Not Found\"}"));
    }

    private void ServeStatic(NetworkStream stream, string pathOnly) {
        string relPath = Uri.UnescapeDataString(pathOnly.TrimStart('/'));
        if (string.IsNullOrWhiteSpace(relPath)) relPath = "index.html";
        string fullPath = Path.GetFullPath(Path.Combine(_root, relPath));
        if (!fullPath.StartsWith(_root, StringComparison.OrdinalIgnoreCase)) {
            SendResponse(stream, 403, "Forbidden", "text/plain", Encoding.UTF8.GetBytes("403 Forbidden"));
            return;
        }
        if (File.Exists(fullPath)) {
            string ext = Path.GetExtension(fullPath);
            string ct = MimeTypes.ContainsKey(ext) ? MimeTypes[ext] : "application/octet-stream";
            byte[] bytes = File.ReadAllBytes(fullPath);
            SendResponse(stream, 200, "OK", ct, bytes);
        } else {
            SendResponse(stream, 404, "Not Found", "text/plain", Encoding.UTF8.GetBytes("404 Not Found"));
        }
    }

    private static void SendJson(NetworkStream stream, JavaScriptSerializer ser, object obj) {
        string json = ser.Serialize(obj);
        byte[] bytes = Encoding.UTF8.GetBytes(json);
        SendResponse(stream, 200, "OK", "application/json; charset=utf-8", bytes);
    }

    private static void SendResponse(NetworkStream stream, int code, string text, string contentType, byte[] body) {
        string hdr = "HTTP/1.1 " + code + " " + text + "\r\n" +
                     "Content-Type: " + contentType + "\r\n" +
                     "Content-Length: " + body.Length + "\r\n" +
                     "Cache-Control: no-cache, no-store, must-revalidate\r\n" +
                     "Access-Control-Allow-Origin: *\r\n" +
                     "Access-Control-Allow-Methods: GET, POST, OPTIONS\r\n" +
                     "Access-Control-Allow-Headers: Content-Type\r\n" +
                     "Connection: close\r\n\r\n";
        byte[] hdrBytes = Encoding.ASCII.GetBytes(hdr);
        stream.Write(hdrBytes, 0, hdrBytes.Length);
        if (body.Length > 0) stream.Write(body, 0, body.Length);
        stream.Flush();
    }
}
"@

function Get-LanIp {
  try {
    $addrs = [System.Net.Dns]::GetHostAddresses([System.Net.Dns]::GetHostName()) |
      Where-Object {
        $_.AddressFamily -eq [System.Net.Sockets.AddressFamily]::InterNetwork -and
        -not $_.IPAddressToString.StartsWith('127.') -and
        -not $_.IPAddressToString.StartsWith('169.254.')
      }
    if ($addrs -is [array] -and $addrs.Length -gt 0) { return $addrs[0].IPAddressToString }
    if ($addrs) { return $addrs.IPAddressToString }
  } catch {}
  return '127.0.0.1'
}

$lanIp = Get-LanIp
$server = New-Object CoopHttpServer($root, $Port, $lanIp)
try {
  $server.Run()
} finally {
  $server.Stop()
}
