using MediCareService.Data;
using MediCareService.Entities;
using MediCareService.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace MediCareService.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin,SuperAdmin,superadmin")]
    public class UsersController(MediCareDbContext context) : ControllerBase
    {
        // GET: api/Users
        [HttpGet]
        public async Task<ActionResult<IEnumerable<User>>> GetUsers()
        {
            return await context.Users.ToListAsync();
        }

        // POST: api/Users
        [HttpPost]
        public async Task<ActionResult<User>> CreateUser(CreateUserDto data)
        {
            if (await context.Users.AnyAsync(u => u.Username == data.Username))
            {
                return BadRequest("Username already exists.");
            }

            var user = new User
            {
                Id = Guid.NewGuid(),
                Username = data.Username,
                Email = data.Email,
                Phone = data.Phone,
                IsActive = data.IsActive,
                Role = !string.IsNullOrWhiteSpace(data.Role) ? data.Role : "User"
            };

            var hasher = new PasswordHasher<User>();
            user.Passwordhash = hasher.HashPassword(user, !string.IsNullOrEmpty(data.Password) ? data.Password : "Default123!");

            context.Users.Add(user);
            await context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetUsers), new { id = user.Id }, user);
        }

        // PUT: api/Users/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateUser(Guid id, CreateUserDto data)
        {
            var user = await context.Users.FindAsync(id);
            if (user == null)
            {
                return NotFound("User not found.");
            }

            if (user.Username != data.Username && await context.Users.AnyAsync(u => u.Username == data.Username))
            {
                return BadRequest("Username already exists.");
            }

            user.Username = data.Username;
            user.Email = data.Email;
            user.Phone = data.Phone;
            user.IsActive = data.IsActive;
            
            if (!string.IsNullOrWhiteSpace(data.Role))
            {
                user.Role = data.Role;
            }

            if (!string.IsNullOrEmpty(data.Password))
            {
                var hasher = new PasswordHasher<User>();
                user.Passwordhash = hasher.HashPassword(user, data.Password);
            }

            context.Users.Update(user);
            await context.SaveChangesAsync();

            return Ok(user);
        }

        // DELETE: api/Users/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteUser(Guid id)
        {
            var user = await context.Users.FindAsync(id);
            if (user == null)
            {
                return NotFound("User not found.");
            }

            context.Users.Remove(user);
            await context.SaveChangesAsync();

            return Ok(new { message = "User deleted successfully." });
        }
    }
}
