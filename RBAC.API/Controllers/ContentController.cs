using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using RBAC.API.Data;
using RBAC.API.Models;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace RBAC.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize] // RBAC: All endpoints require authentication
    public class ContentController : ControllerBase
    {
        private readonly RBACDbContext _context;

        public ContentController(RBACDbContext context)
        {
            _context = context;
        }

        // RBAC: Read access for all authenticated users (Admin, Editor, Viewer)
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Content>>> GetContents()
        {
            var contents = await _context.Contents
                .OrderByDescending(c => c.CreatedAt)
                .ToListAsync();
            
            return Ok(contents);
        }

        // RBAC: Read access for all authenticated users
        [HttpGet("{id}")]
        public async Task<ActionResult<Content>> GetContent(int id)
        {
            var content = await _context.Contents.FindAsync(id);
            
            if (content == null)
            {
                return NotFound();
            }
            
            return Ok(content);
        }

        // RBAC: Create access for Admin and Editor only
        [HttpPost]
        [Authorize(Roles = "Admin,Editor")]
        public async Task<ActionResult<Content>> CreateContent([FromBody] Content content)
        {
            var username = User.FindFirst(ClaimTypes.Name)?.Value;
            
            content.CreatedBy = username ?? "Unknown";
            content.CreatedAt = DateTime.UtcNow;
            
            _context.Contents.Add(content);
            await _context.SaveChangesAsync();
            
            return CreatedAtAction(nameof(GetContent), new { id = content.Id }, content);
        }

        // RBAC: Update access for Admin and Editor only
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin,Editor")]
        public async Task<IActionResult> UpdateContent(int id, [FromBody] Content content)
        {
            var existingContent = await _context.Contents.FindAsync(id);
            
            if (existingContent == null)
            {
                return NotFound();
            }
            
            existingContent.Title = content.Title;
            existingContent.Body = content.Body;
            existingContent.UpdatedAt = DateTime.UtcNow;
            
            await _context.SaveChangesAsync();
            
            return NoContent();
        }

        // RBAC: Delete access for Admin only
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteContent(int id)
        {
            var content = await _context.Contents.FindAsync(id);
            
            if (content == null)
            {
                return NotFound();
            }
            
            _context.Contents.Remove(content);
            await _context.SaveChangesAsync();
            
            return NoContent();
        }
    }
}
