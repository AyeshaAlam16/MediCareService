using MediCareService.Entities;
using MediCareService.Models;

namespace MediCareService.Services
{
    public interface IAuthService
    {
        Task<User> RegisterAsync(CreateUserDto data);
        Task<TokensDto> LoginAsync(UserDto request);
        Task<TokensDto> RefreshTokenAsync(RefreshTokenRequestDto request);
    }
}
