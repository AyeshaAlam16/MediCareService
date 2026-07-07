using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using MediCareService.Models;

namespace MediCareService.Services
{
    public interface IPurchaseOrderService
    {
        Task<IEnumerable<PurchaseOrderDto>> GetAllAsync();
        Task<PurchaseOrderDto?> GetByIdAsync(int id);
        Task<PurchaseOrderDto> CreateAsync(CreatePurchaseOrderDto dto, Guid userId);
        Task<PurchaseOrderDto?> UpdateAsync(int id, CreatePurchaseOrderDto dto, Guid userId);
        Task<bool> DeleteAsync(int id);
    }
}
