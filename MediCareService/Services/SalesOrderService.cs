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
    public class SalesOrderService(MediCareDbContext context) : ISalesOrderService
    {
        public async Task<IEnumerable<SalesOrderDto>> GetAllAsync()
        {
            var salesOrders = await context.SalesOrder
                .Include(so => so.SalesOrderLists)
                .ThenInclude(sol => sol.Item)
                .OrderByDescending(so => so.CreatedDate)
                .ToListAsync();

            return salesOrders.Select(MapToDto);
        }

        public async Task<SalesOrderDto?> GetByIdAsync(int id)
        {
            var salesOrder = await context.SalesOrder
                .Include(so => so.SalesOrderLists)
                .ThenInclude(sol => sol.Item)
                .FirstOrDefaultAsync(so => so.Id == id);

            if (salesOrder == null) return null;
            return MapToDto(salesOrder);
        }

        public async Task<SalesOrderDto> CreateAsync(CreateSalesOrderDto dto, Guid? userId)
        {
            var salesOrder = new SalesOrder
            {
                SalesOrderNo = string.IsNullOrWhiteSpace(dto.SalesOrderNo) 
                    ? "SO-" + new Random().Next(10000, 99999) 
                    : dto.SalesOrderNo,
                CustomerId = dto.CustomerId,
                CreatedDate = DateTime.Now,
                CreatedByUser = userId,
                UpdatedByUser = userId ?? Guid.Empty,
                UpdatedDate = DateTime.Now,
                StatusCode = dto.StatusCode ?? 1, // Default to 1 (e.g. Pending)
                SalesOrderDate = dto.SalesOrderDate ?? DateTime.Now,
                TotalRecievedAmount = dto.TotalRecievedAmount ?? 0
            };

            // Process line items
            decimal totalAmount = 0;
            decimal totalDiscount = 0;
            decimal totalTax = 0;
            decimal totalPayableAmount = 0;

            foreach (var lineDto in dto.SalesOrderLists)
            {
                int quantity = lineDto.Quantity ?? 0;
                decimal price = lineDto.Price ?? 0;
                decimal discount = lineDto.Discount ?? 0;
                decimal tax = lineDto.Tax ?? 0;

                decimal lineTotal = quantity * price;
                decimal linePayable = lineTotal - discount + tax;

                totalAmount += lineTotal;
                totalDiscount += discount;
                totalTax += tax;
                totalPayableAmount += linePayable;

                var line = new SalesOrderList
                {
                    ItemId = lineDto.ItemId,
                    Quantity = quantity,
                    Price = price,
                    TotalAmount = lineTotal,
                    Discount = discount,
                    Tax = tax,
                    PayableAmount = linePayable,
                    Balance = linePayable, // initial balance is payable amount
                    QuantityInPieces = lineDto.QuantityInPieces ?? 0,
                    QuantityInCtn = lineDto.QuantityInCtn ?? 0,
                    QuantityInPack = lineDto.QuantityInPack ?? 0
                };

                salesOrder.SalesOrderLists.Add(line);
            }

            salesOrder.TotalAmount = totalAmount;
            salesOrder.TotalDiscount = totalDiscount;
            salesOrder.TotalTax = totalTax;
            salesOrder.TotalPayableAmount = totalPayableAmount;
            salesOrder.TotalDueAmount = totalPayableAmount - salesOrder.TotalRecievedAmount;

            context.SalesOrder.Add(salesOrder);
            await context.SaveChangesAsync();

            // Reload to fetch Items for output DTO mapping
            return await GetByIdAsync(salesOrder.Id) ?? MapToDto(salesOrder);
        }

        public async Task<SalesOrderDto?> UpdateAsync(int id, CreateSalesOrderDto dto, Guid? userId)
        {
            var salesOrder = await context.SalesOrder
                .Include(so => so.SalesOrderLists)
                .FirstOrDefaultAsync(so => so.Id == id);

            if (salesOrder == null) return null;

            salesOrder.SalesOrderNo = dto.SalesOrderNo;
            salesOrder.CustomerId = dto.CustomerId;
            salesOrder.StatusCode = dto.StatusCode ?? salesOrder.StatusCode;
            salesOrder.SalesOrderDate = dto.SalesOrderDate ?? salesOrder.SalesOrderDate;
            salesOrder.TotalRecievedAmount = dto.TotalRecievedAmount ?? 0;
            salesOrder.UpdatedByUser = userId ?? Guid.Empty;
            salesOrder.UpdatedDate = DateTime.Now;

            // Remove existing lines and insert new ones
            context.SalesOrderList.RemoveRange(salesOrder.SalesOrderLists);
            salesOrder.SalesOrderLists.Clear();

            decimal totalAmount = 0;
            decimal totalDiscount = 0;
            decimal totalTax = 0;
            decimal totalPayableAmount = 0;

            foreach (var lineDto in dto.SalesOrderLists)
            {
                int quantity = lineDto.Quantity ?? 0;
                decimal price = lineDto.Price ?? 0;
                decimal discount = lineDto.Discount ?? 0;
                decimal tax = lineDto.Tax ?? 0;

                decimal lineTotal = quantity * price;
                decimal linePayable = lineTotal - discount + tax;

                totalAmount += lineTotal;
                totalDiscount += discount;
                totalTax += tax;
                totalPayableAmount += linePayable;

                var line = new SalesOrderList
                {
                    ItemId = lineDto.ItemId,
                    Quantity = quantity,
                    Price = price,
                    TotalAmount = lineTotal,
                    Discount = discount,
                    Tax = tax,
                    PayableAmount = linePayable,
                    Balance = linePayable,
                    QuantityInPieces = lineDto.QuantityInPieces ?? 0,
                    QuantityInCtn = lineDto.QuantityInCtn ?? 0,
                    QuantityInPack = lineDto.QuantityInPack ?? 0
                };

                salesOrder.SalesOrderLists.Add(line);
            }

            salesOrder.TotalAmount = totalAmount;
            salesOrder.TotalDiscount = totalDiscount;
            salesOrder.TotalTax = totalTax;
            salesOrder.TotalPayableAmount = totalPayableAmount;
            salesOrder.TotalDueAmount = totalPayableAmount - salesOrder.TotalRecievedAmount;

            await context.SaveChangesAsync();

            // Reload to fetch Items for output DTO mapping
            return await GetByIdAsync(salesOrder.Id);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var salesOrder = await context.SalesOrder
                .Include(so => so.SalesOrderLists)
                .FirstOrDefaultAsync(so => so.Id == id);

            if (salesOrder == null) return false;

            context.SalesOrderList.RemoveRange(salesOrder.SalesOrderLists);
            context.SalesOrder.Remove(salesOrder);
            await context.SaveChangesAsync();

            return true;
        }

        private static SalesOrderDto MapToDto(SalesOrder so)
        {
            return new SalesOrderDto
            {
                Id = so.Id,
                SalesOrderNo = so.SalesOrderNo,
                CustomerId = so.CustomerId,
                CreatedDate = so.CreatedDate,
                UpdatedByUser = so.UpdatedByUser,
                UpdatedDate = so.UpdatedDate,
                CreatedByUser = so.CreatedByUser,
                StatusCode = so.StatusCode,
                SalesOrderDate = so.SalesOrderDate,
                TotalAmount = so.TotalAmount,
                TotalDiscount = so.TotalDiscount,
                TotalTax = so.TotalTax,
                TotalPayableAmount = so.TotalPayableAmount,
                TotalRecievedAmount = so.TotalRecievedAmount,
                TotalDueAmount = so.TotalDueAmount,
                SalesOrderLists = so.SalesOrderLists.Select(sol => new SalesOrderListDto
                {
                    Id = sol.Id,
                    ItemId = sol.ItemId,
                    ItemName = sol.Item?.Name ?? "Item " + sol.ItemId, // fall back if item navigation is null
                    SalesOrderId = sol.SalesOrderId,
                    Quantity = sol.Quantity,
                    Price = sol.Price,
                    TotalAmount = sol.TotalAmount,
                    Balance = sol.Balance,
                    Discount = sol.Discount,
                    Tax = sol.Tax,
                    PayableAmount = sol.PayableAmount,
                    QuantityInPieces = sol.QuantityInPieces,
                    QuantityInCtn = sol.QuantityInCtn,
                    QuantityInPack = sol.QuantityInPack
                }).ToList()
            };
        }
    }
}
