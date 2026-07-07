using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using MediCareService.Data;
using MediCareService.Entities;
using MediCareService.Models;
using Microsoft.EntityFrameworkCore;

namespace MediCareService.Services
{
    public class ItemService(MediCareDbContext context) : IItemService
    {
        public async Task<IEnumerable<ItemDto>> GetAllAsync()
        {
            var items = await context.Item.ToListAsync();
            return items.Select(MapToDto);
        }

        public async Task<ItemDto?> GetByIdAsync(int id)
        {
            var item = await context.Item.FindAsync(id);
            if (item == null) return null;
            return MapToDto(item);
        }

        public async Task<ItemDto> CreateAsync(CreateItemDto dto)
        {
            var item = new Item
            {
                Name = dto.Name,
                Power = dto.Power,
                ExpiryDate = dto.ExpiryDate,
                BatchNo = dto.BatchNo,
                ManufactureDate = dto.ManufactureDate,
                TypeCode = dto.TypeCode
            };

            context.Item.Add(item);
            await context.SaveChangesAsync();

            return MapToDto(item);
        }

        public async Task<ItemDto?> UpdateAsync(int id, CreateItemDto dto)
        {
            var item = await context.Item.FindAsync(id);
            if (item == null) return null;

            item.Name = dto.Name;
            item.Power = dto.Power;
            item.ExpiryDate = dto.ExpiryDate;
            item.BatchNo = dto.BatchNo;
            item.ManufactureDate = dto.ManufactureDate;
            item.TypeCode = dto.TypeCode;

            await context.SaveChangesAsync();

            return MapToDto(item);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var item = await context.Item.FindAsync(id);
            if (item == null) return false;

            context.Item.Remove(item);
            await context.SaveChangesAsync();
            return true;
        }

        private static ItemDto MapToDto(Item item)
        {
            return new ItemDto
            {
                Id = item.Id,
                Name = item.Name,
                Power = item.Power,
                ExpiryDate = item.ExpiryDate,
                BatchNo = item.BatchNo,
                ManufactureDate = item.ManufactureDate,
                TypeCode = item.TypeCode
            };
        }
    }
}
