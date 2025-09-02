using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using RBAC.API.Data;
using RBAC.API.Models;
using Microsoft.EntityFrameworkCore;

namespace RBAC.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")] // RBAC: Admin-only access
    public class UserManagementController : ControllerBase
    {
        private readonly RBACDbContext _context;

        public UserManagementController(RBACDbContext context)
        {
            _context = context;
        }

        // RBAC: Get all users (Admin only)
        [HttpGet]
        public async Task<ActionResult<IEnumerable<object>>> GetUsers()
        {
            var users = await _context.Users
                .Select(u => new { u.Id, u.Username, u.Role, u.Email, u.CreatedAt, u.IsActive })
                .OrderBy(u => u.Username)
                .ToListAsync();
            
            return Ok(users);
        }

        // RBAC: Get user by ID (Admin only)
        [HttpGet("{id}")]
        public async Task<ActionResult<object>> GetUser(int id)
        {
            var user = await _context.Users
                .Where(u => u.Id == id)
                .Select(u => new { u.Id, u.Username, u.Role, u.Email, u.CreatedAt, u.IsActive })
                .FirstOrDefaultAsync();
            
            if (user == null)
            {
                return NotFound();
            }
            
            return Ok(user);
        }

        // RBAC: Create new user (Admin only)
        [HttpPost]
        public async Task<ActionResult<User>> CreateUser([FromBody] CreateUserRequest request)
        {
            // RBAC: Check if username already exists
            if (await _context.Users.AnyAsync(u => u.Username == request.Username))
            {
                return BadRequest(new { message = "Username already exists" });
            }

            var user = new User
            {
                Username = request.Username,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
                Role = request.Role,
                Email = request.Email,
                CreatedAt = DateTime.UtcNow,
                IsActive = true
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetUser), new { id = user.Id }, 
                new { user.Id, user.Username, user.Role, user.Email, user.CreatedAt, user.IsActive });
        }

        // RBAC: Update user role (Admin only)
        [HttpPut("{id}/role")]
        public async Task<IActionResult> UpdateUserRole(int id, [FromBody] UpdateRoleRequest request)
        {
            var user = await _context.Users.FindAsync(id);
            
            if (user == null)
            {
                return NotFound();
            }

            user.Role = request.Role;
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // RBAC: Toggle user active status (Admin only)
        [HttpPut("{id}/toggle-status")]
        public async Task<IActionResult> ToggleUserStatus(int id)
        {
            var user = await _context.Users.FindAsync(id);
            
            if (user == null)
            {
                return NotFound();
            }

            user.IsActive = !user.IsActive;
            await _context.SaveChangesAsync();

            return Ok(new { user.Id, user.Username, user.IsActive });
        }

        // RBAC: Delete user (Admin only)
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            var user = await _context.Users.FindAsync(id);
            
            if (user == null)
            {
                return NotFound();
            }

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }

    // RBAC: Request models for user management
    public class CreateUserRequest
    {
        public string Username { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        public string? Email { get; set; }
    }

    public class UpdateRoleRequest
    {
        public string Role { get; set; } = string.Empty;
    }
}
