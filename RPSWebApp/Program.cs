var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.UseDefaultFiles();
app.UseStaticFiles();

List<Dictionary<string, string>> moves =
[
    new()
    {
        ["name"] = "Rock",
        ["icon"] = "&#129704;"
    },
    new()
    {
        ["name"] = "Paper",
        ["icon"] = "&#128196;"
    },
    new()
    {
        ["name"] = "Scissors",
        ["icon"] = "️&#9986;&#65039;"
    },
    new()
    {
        ["name"] = "Fire",
        ["icon"] = "️&#128293;"
    },
    new()
    {
        ["name"] = "Water",
        ["icon"] = "&#127754;"
    },
    new()
    {
        ["name"] = "Earth",
        ["icon"] = "&#127793;"
    },
    new()
    {
        ["name"] = "Air",
        ["icon"] = "&#127811;"
    },
];

app.MapGet("/api/moves", () => Results.Ok(moves));

app.MapPost("/api/moves", (AddMoveRequest req) =>
{
    // moves.Add(req.Name);
    // return Results.Created($"/api/moves/{req.Name}", req.Name);
});

app.MapPost("api/play", (PlayRequest req) =>
{
    int playerMove = req.Move;
    if (playerMove < 0) return Results.BadRequest();

    int cpuMove = Random.Shared.Next(moves.Count);

    string outcome = "draw";

    if (playerMove != cpuMove)
    {
        outcome = "win";
        for (int i = playerMove + 1; i <= playerMove + moves.Count / 2; i++)
        {
            if (i % moves.Count == cpuMove) outcome = "lose";
        }
    }

    Console.WriteLine(outcome, moves[playerMove], moves[cpuMove]);

    return Results.Ok(new { outcome, player = moves[playerMove], cpu = moves[cpuMove] });
});

app.Run();

record AddMoveRequest(string Name);

record PlayRequest(int Move);