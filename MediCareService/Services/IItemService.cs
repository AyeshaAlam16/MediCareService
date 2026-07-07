using System.Collections.Generic;
using System.Threading.Tasks;
using MediCareService.Models;

namespace MediCareService.Services
{
    public interface IItemService
    {
        Task<IEnumerable<ItemDto>> GetAllAsync();
        Task<ItemDto?> GetByIdAsync(int id);
        Task<ItemDto> CreateAsync(CreateItemDto dto);
        Task<ItemDto?> UpdateAsync(int id, CreateItemDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
