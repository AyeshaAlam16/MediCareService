using MediCareService.Entities;
using MediCareService.Models;
using MediCareService.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;

namespace MediCareService.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController(IAuthService authService) : ControllerBase

    {
        public static User user = new();
        [HttpPost("register")]
        public async Task<ActionResult<User>> Register(CreateUserDto data)
        {
            var user =await authService.RegisterAsync(data);
            if(user == null)
            {
                return BadRequest("User Already Exists");
            }   
            return Ok(user);

        }
        [HttpPost("login")]

        public async Task<ActionResult<TokensDto>> Login(UserDto data)
        {
            var response = await authService.LoginAsync(data);
            if (response == null)
            {
                return BadRequest("Invalid username or password");
            }   
            return Ok(response);


        }
        [HttpPost("refresh-token")]
        public async Task<ActionResult<TokensDto>> RefreshToken(RefreshTokenRequestDto request)
        {
            var response = await authService.RefreshTokenAsync(request);
         if (response == null || response.AccessToken is null ||response.RefreshToken is null)
            {
                return BadRequest("Invalid token");
            }
            return Ok(response);
        }
        [Authorize]
        [HttpGet]
        public IActionResult AuthenticationEndpoint()
        {
            return new JsonResult(new { message = "You are authenticated!" });
        }
        [Authorize(Roles ="Admin")]
        [HttpGet ("admin-only")]
        public IActionResult AuthenticationEndpointAdminOnly()
        {
            return new JsonResult(new { message = "You are an authenticated Admin!" });
        }

    }
}
