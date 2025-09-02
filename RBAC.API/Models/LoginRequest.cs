using System.ComponentModel.DataAnnotations;

namespace RBAC.API.Models
{
    // RBAC: Login request model
    public class LoginRequest
    {
        [Required]
        public string Username { get; set; } = string.Empty;
        
        [Required]
        public string Password { get; set; } = string.Empty;
    }
}
