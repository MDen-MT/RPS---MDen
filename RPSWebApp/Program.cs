using System.Security.Cryptography;
using System.Text;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.UseDefaultFiles();
app.UseStaticFiles();

List<Dictionary<string, string>> moves =
[
    new()
    {
        ["name"] = "rock",
        ["icon"] = "&#129704;"
    },
    new()
    {
        ["name"] = "paper",
        ["icon"] = "&#128196;"
    },
    new()
    {
        ["name"] = "scissors",
        ["icon"] = "️&#9986;&#65039;"
    },
    new()
    {
        ["name"] = "fire",
        ["icon"] = "️&#128293;"
    },
    new()
    {
        ["name"] = "water",
        ["icon"] = "&#127754;"
    },
    new()
    {
        ["name"] = "earth",
        ["icon"] = "&#127793;"
    },
    new()
    {
        ["name"] = "air",
        ["icon"] = "&#127811;"
    },
];

Dictionary<string, List<string>> hmacHashes = new Dictionary<string, List<string>>();

app.MapGet("/api/moves", () => Results.Ok(moves));

app.MapGet("/api/generateCPUMove", () =>
{
    var move = moves[Random.Shared.Next(moves.Count)];
    byte[] name = Encoding.UTF8.GetBytes(move["name"]);
    
    byte[] key = RandomNumberGenerator.GetBytes(32);
    string hexKey = Convert.ToHexString(key);

    byte[] hash = HMACSHA3_256.HashData(key, name);
    string hexHash = Convert.ToHexString(hash);

    var data = new List<string>();
    data.Add(move["name"]);
    data.Add(hexKey);
    
    hmacHashes[hexHash] = data;
    
    return Results.Ok(hexHash);
});

app.MapPost("/api/removeCPUMove", (RemoveCPUMove req) =>
{
    string move = req.Move;
    if (!hmacHashes.Keys.Contains(move)) return Results.BadRequest();
    hmacHashes.Remove(req.Move);
    return Results.Ok();
});

app.MapPost("/api/moves", (AddMoveRequest req) =>
{
    // moves.Add(req.Name);
    // return Results.Created($"/api/moves/{req.Name}", req.Name);
});

app.MapPost("api/play", (PlayRequest req) =>
{
    int playerMove = req.PlayerMove;
    if (playerMove < 0) return Results.BadRequest();

    string cpuHash = req.CPUMove;
    string cpuMove = hmacHashes[cpuHash][0];
    string cpuKey = hmacHashes[cpuHash][1];
    
    hmacHashes.Remove(cpuHash);

    int cpuMoveIndex = moves.FindIndex(m => m["name"] == cpuMove);
    
    string outcome = "DRAW";

    if (playerMove != cpuMoveIndex)
    {
        outcome = "WIN";
        for (int i = playerMove + 1; i <= playerMove + moves.Count / 2; i++)
        {
            if (i % moves.Count == cpuMoveIndex) outcome = "LOSE";
        }
    }
    
    return Results.Ok(new { outcome, cpuMove = moves[cpuMoveIndex], cpuKey });
});

app.Run();

record AddMoveRequest(string Name);
record PlayRequest(int PlayerMove, string CPUMove);
record RemoveCPUMove(string Move);