using System.Security.Cryptography;
using System.Text;
using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.UseDefaultFiles();
app.UseStaticFiles();

List<Dictionary<string, string>>? presetMoves = null;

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
    }
];

Dictionary<string, List<string>> hmacHashes = new Dictionary<string, List<string>>();

app.MapGet("/api/moves", () => Results.Ok(moves));

app.MapPost("/api/moves/generateCPUMove", () =>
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

app.MapPost("/api/moves/removeCPUMove", (RemoveCPUMove req) =>
{
    string move = req.Move;
    if (!hmacHashes.Keys.Contains(move)) return Results.BadRequest();
    hmacHashes.Remove(req.Move);
    return Results.Ok();
});

app.MapPost("/api/moves/addMove", () =>
{
    if (presetMoves == null)
    {
        string jsonString = File.ReadAllText("src/moves.json");
        presetMoves = JsonSerializer.Deserialize<List<Dictionary<string, string>>>(jsonString);
    }

    var validMoves = presetMoves.Except(moves).ToList();
    Dictionary<string, string> randomMove;
    if (validMoves.Any())
    {
        randomMove = validMoves[Random.Shared.Next(validMoves.Count)];
    }
    else
    {
        randomMove = presetMoves[Random.Shared.Next(presetMoves.Count)];
    }

    moves.Add(randomMove);

    return Results.Ok(randomMove);
});

app.MapPost("/api/moves/removeMove", (RemoveMove req) =>
{
    string move = req.Move;
    if (!moves.Any(m => m["name"] == move)) return Results.BadRequest();
    moves.RemoveAll(m => m["name"] == move);
    return Results.Ok();
});

app.MapPost("/api/moves/changeMovePosition", (ChangeMovePosition req) =>
{
    string moveName = req.Move;
    if (!moves.Any(m => m["name"] == moveName)) return Results.BadRequest();
    var move = moves.First(m => m["name"] == moveName);
    var copy = new Dictionary<string, string>(move);
    moves.Remove(move);
    moves.Insert(req.Position, copy);
    return Results.Ok();
});

app.MapPost("/api/moves/renameMove", (RenameMove req) =>
{
    moves[req.Index]["name"] = req.Name;
    return Results.Ok();
});

app.MapPost("/api/moves/changeMoveIcon", (ChangeMoveIcon req) =>
{
    moves[req.Index]["icon"] = req.Icon;
    return Results.Ok();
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

record RemoveMove(string Move);

record ChangeMovePosition(string Move, int Position);

record RenameMove(string Name, int Index);
record ChangeMoveIcon(string Icon, int Index);

record PlayRequest(int PlayerMove, string CPUMove);

record RemoveCPUMove(string Move);