using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using MediCareService.Models;

namespace MediCareService.Services
{
    public interface ISalesOrderService
    {
        Task<IEnumerable<SalesOrderDto>> GetAllAsync();
        Task<SalesOrderDto?> GetByIdAsync(int id);
        Task<SalesOrderDto> CreateAsync(CreateSalesOrderDto dto, Guid? userId);
        Task<SalesOrderDto?> UpdateAsync(int id, CreateSalesOrderDto dto, Guid? userId);
        Task<bool> DeleteAsync(int id);
    }
}
