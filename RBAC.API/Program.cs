using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using RBAC.API.Data;
using RBAC.API.Services;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// RBAC: Add services to the container
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

// RBAC: Configure Swagger with JWT authentication
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "RBAC API", Version = "v1" });
    
    // RBAC: Add JWT authentication to Swagger
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme. Example: \"Authorization: Bearer {token}\"",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            new string[] {}
        }
    });
});

// RBAC: Configure Entity Framework with SQL Server
builder.Services.AddDbContext<RBACDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// RBAC: Configure JWT Authentication
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.ASCII.GetBytes(builder.Configuration["Jwt:Key"] ?? "YourSuperSecretKeyHere12345678901234567890")),
            ValidateIssuer = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"] ?? "RBAC.API",
            ValidateAudience = true,
            ValidAudience = builder.Configuration["Jwt:Audience"] ?? "RBAC.Client",
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero
        };
    });

// RBAC: Configure Authorization
builder.Services.AddAuthorization();

// RBAC: Register JWT service
builder.Services.AddScoped<JwtService>();

// RBAC: Configure CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp",
        policy =>
        {
            policy.WithOrigins("http://localhost:3002")
                  .AllowAnyHeader()
                  .AllowAnyMethod()
                  .AllowCredentials();
        });
});



var app = builder.Build();

// RBAC: Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

// RBAC: Use CORS - Must be before Authentication/Authorization
app.UseCors("AllowReactApp");

// RBAC: Use Authentication and Authorization middleware
app.UseAuthentication();
app.UseAuthorization();

// RBAC: Map controllers
app.MapControllers();

// RBAC: Ensure database is created and seeded
using (var scope = app.Services.CreateScope())
{
    try
    {
        var context = scope.ServiceProvider.GetRequiredService<RBACDbContext>();
        var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
        
        logger.LogInformation("Creating database...");
        context.Database.EnsureCreated();
        logger.LogInformation("Database created successfully");
        
        // Check if users exist
        var userCount = context.Users.Count();
        logger.LogInformation("Database contains {UserCount} users", userCount);
        
        if (userCount == 0)
        {
            logger.LogInformation("No users found, seeding database...");
            // Force a save to trigger seeding
            context.SaveChanges();
            userCount = context.Users.Count();
            logger.LogInformation("Database seeded with {UserCount} users", userCount);
        }
    }
    catch (Exception ex)
    {
        var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "Error during database initialization");
    }
}

app.Run();
