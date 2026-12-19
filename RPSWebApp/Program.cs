var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.UseDefaultFiles();
app.UseStaticFiles();

List<string> moves = ["rock", "scissors", "paper"];

app.MapGet("/api/moves", () => Results.Ok(moves));

app.MapPost("/api/moves", (AddMoveRequest req) =>
{
    moves.Add(req.Name);
    return Results.Created($"/api/moves/{req.Name}", req.Name);
});

app.MapPost("api/play", (PlayRequest req) =>
{
    int playerMove = moves.IndexOf(req.Name);
    if (playerMove < 0) return Results.BadRequest();

    int cpuMove = Random.Shared.Next(moves.Count);

    string outcome = "draw";


    if (playerMove != cpuMove)
    {
        outcome = "lose";
        for (int i = playerMove + 1; i <= playerMove + moves.Count / 2; i++)
        {
            if (i % moves.Count == cpuMove) outcome = "win";
        }
    }

    Console.WriteLine(outcome, moves[playerMove], moves[cpuMove]);

    return Results.Ok(new { outcome, player = moves[playerMove], cpu = moves[cpuMove] });
});

app.Run();

record AddMoveRequest(string Name);

record PlayRequest(string Name);