using MediCareService.Data;
using MediCareService.Entities;
using MediCareService.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.AccessControl;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using static System.Runtime.InteropServices.JavaScript.JSType;

namespace MediCareService.Services
{
    public class AuthService(MediCareDbContext context, IConfiguration configuration) : IAuthService
    {
        public async Task<TokensDto> LoginAsync(UserDto data)
        {
            var user = await context.Users.FirstOrDefaultAsync(u => u.Username == data.Username);
            if (user == null)
            {
                return null;

            }
            if (new PasswordHasher<User>().VerifyHashedPassword(user, user.Passwordhash, data.Password) == PasswordVerificationResult.Failed)
            {

                return null;
            }

            return await CreateTokenResponse(user);

        }

        private async Task<TokensDto> CreateTokenResponse(User user)
        {
            return new TokensDto
            {
                AccessToken = CreateToken(user),
                RefreshToken = await SaveRefreshTokenAsync(user)
            };
        }

        public async Task<User> RegisterAsync(CreateUserDto data)
        {
            if (await context.Users.AnyAsync(u => u.Username == data.Username))
            {
                return null;

            }
            var user = new User();

            var hashPassword = new PasswordHasher<User>()
               .HashPassword(user, data.Password);

            user.Username = data.Username;
            user.Passwordhash = hashPassword;
            user.Email = data.Email;
            user.Phone = data.Phone;
            user.IsActive = data.IsActive;
            
            // Dynamically assign role for testing/demonstration purposes: 
            // If role is explicitly provided, use it, otherwise fall back to the username-based heuristic.
            user.Role = !string.IsNullOrWhiteSpace(data.Role) 
                ? data.Role 
                : (data.Username.ToLower().Contains("admin") ? "Admin" : "User");
                
            context.Users.Add(user);
            await context.SaveChangesAsync();

            return user;
        }
        private string GenerateRefreshToken()
        {
            var randomNumber = new byte[32];
            using var rng = RandomNumberGenerator.Create();
            rng.GetBytes(randomNumber);
            return Convert.ToBase64String(randomNumber);
        }
        private async Task<string> SaveRefreshTokenAsync(User user)
        {
            string refreshToken = GenerateRefreshToken();
            user.RefreshToken = refreshToken;
            user.RefreshTokenExpiryTime = DateTime.Now.AddDays(7);
            context.Users.Update(user);
            await context.SaveChangesAsync();
            return refreshToken;
        }
        private string CreateToken(User user)
        {
            var claims = new List<Claim>
            {
              new Claim(ClaimTypes.Name,user.Username),
              new Claim(ClaimTypes.NameIdentifier,user.Id.ToString()),
              new Claim(ClaimTypes.Role,user.Role)

        };
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(configuration.GetValue<string>("AppSettings:Token")!));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha512Signature);
            var tokenDescriptor = new JwtSecurityToken
            (
                issuer: configuration.GetValue<string>("AppSettings:issuer"),
                audience: configuration.GetValue<string>("AppSettings:audience"),
                claims: claims,
                expires: DateTime.Now.AddDays(1),
                signingCredentials: creds
                );

            return new JwtSecurityTokenHandler().WriteToken(tokenDescriptor);


        }
        public async Task<TokensDto> RefreshTokenAsync(RefreshTokenRequestDto request)
        {
            var user = await ValidateRefreshTokenAsync(request.UserId, request.RefreshToken);
            if (user == null)
            {
                return null;
            }

            return await CreateTokenResponse(user);
        }
        private async Task<User?> ValidateRefreshTokenAsync(Guid UserId, string RefreshToken)
        {

            var user = await context.Users.FindAsync(UserId);
            //var username = principal.Identity!.Name;
            //var user = await context.Users.FirstOrDefaultAsync(u => u.Username == username);
            if (user == null || user.RefreshToken != RefreshToken || user.RefreshTokenExpiryTime <= DateTime.Now)
            {
                return null;
            }
            return user;

        }


    }
}
