using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using RBAC.API.Data;
using RBAC.API.Models;
using RBAC.API.Services;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace RBAC.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly RBACDbContext _context;
        private readonly JwtService _jwtService;

        public AuthController(RBACDbContext context, JwtService jwtService)
        {
            _context = context;
            _jwtService = jwtService;
        }

        // RBAC: Public endpoint for authentication
        [HttpPost("login")]
        public async Task<ActionResult<LoginResponse>> Login([FromBody] LoginRequest request)
        {
            try
            {
                // RBAC: Find user by username
                var user = await _context.Users
                    .FirstOrDefaultAsync(u => u.Username == request.Username && u.IsActive);

                if (user == null)
                {
                    return Unauthorized(new { message = "Invalid username or password" });
                }

                // RBAC: Verify password
                if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
                {
                    return Unauthorized(new { message = "Invalid username or password" });
                }

                // RBAC: Generate JWT token with role claims
                var token = _jwtService.GenerateToken(user);

                var response = new LoginResponse
                {
                    Token = token,
                    Username = user.Username,
                    Role = user.Role,
                    ExpiresAt = DateTime.UtcNow.AddHours(24)
                };

                return Ok(response);
            }
            catch (Exception ex)
            {
                // Log the error for debugging
                return StatusCode(500, new { message = "Internal server error during login" });
            }
        }

        // RBAC: Health check endpoint to test database connection
        [HttpGet("health")]
        public async Task<ActionResult<object>> HealthCheck()
        {
            try
            {
                var userCount = await _context.Users.CountAsync();
                var contentCount = await _context.Contents.CountAsync();
                
                return Ok(new { 
                    status = "healthy", 
                    userCount, 
                    contentCount,
                    message = "Database connection successful"
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { 
                    status = "unhealthy", 
                    error = ex.Message,
                    message = "Database connection failed"
                });
            }
        }

        // RBAC: Get current user info (protected endpoint)
        [HttpGet("me")]
        [Authorize]
        public async Task<ActionResult<object>> GetCurrentUser()
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized();
            }

            var user = await _context.Users
                .Where(u => u.Id == int.Parse(userId))
                .Select(u => new { u.Id, u.Username, u.Role, u.Email, u.CreatedAt })
                .FirstOrDefaultAsync();

            if (user == null)
            {
                return NotFound();
            }

            return Ok(user);
        }
    }
}
