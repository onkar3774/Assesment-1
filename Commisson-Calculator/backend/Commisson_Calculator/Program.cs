using Commisson_Calculator.Services; 

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();

// Register the commission calculator service (DI)
builder.Services.AddScoped<ICommissionCalculator, CommissionCalculator>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("LocalDev", policy =>
    {
        policy
            .AllowAnyOrigin()   // For local dev only. Change to specific origins in production.
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

// Swagger/OpenAPI (dev only)
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Use CORS policy before mapping controllers
app.UseCors("LocalDev");

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();
