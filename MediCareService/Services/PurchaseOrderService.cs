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
    public class PurchaseOrderService(MediCareDbContext context) : IPurchaseOrderService
    {
        public async Task<IEnumerable<PurchaseOrderDto>> GetAllAsync()
        {
            var purchaseOrders = await context.PurchaseOrder
                .Include(po => po.PurchaseOrderLists)
                .ThenInclude(pol => pol.Item)
                .OrderByDescending(po => po.CreatedDate)
                .ToListAsync();

            return purchaseOrders.Select(MapToDto);
        }

        public async Task<PurchaseOrderDto?> GetByIdAsync(int id)
        {
            var purchaseOrder = await context.PurchaseOrder
                .Include(po => po.PurchaseOrderLists)
                .ThenInclude(pol => pol.Item)
                .FirstOrDefaultAsync(po => po.Id == id);

            if (purchaseOrder == null) return null;
            return MapToDto(purchaseOrder);
        }

        public async Task<PurchaseOrderDto> CreateAsync(CreatePurchaseOrderDto dto, Guid userId)
        {
            var purchaseOrder = new PurchaseOrder
            {
                PONumber = string.IsNullOrWhiteSpace(dto.PONumber)
                    ? "PO-" + new Random().Next(10000, 99999)
                    : dto.PONumber,
                PODate = dto.PODate ?? DateTime.Now,
                CreatedDate = DateTime.Now,
                CreatedByUser = userId,
                UpdatedDate = DateTime.Now,
                UpdatedByUser = userId,
                StatusCode = dto.StatusCode,
                PaidAmount = dto.PaidAmount ?? 0,
                VendorId = dto.VendorId,
                PaymentStatus = dto.PaymentStatus,
                PaymentMethod = dto.PaymentMethod,
                LastPaymentDate = dto.LastPaymentDate,
                IsInstallmentAppllied = dto.IsInstallmentAppllied,
                InstallmentCount = dto.InstallmentCount ?? 0,
                InstallmentAmount = dto.InstallmentAmount ?? 0,
                NextInstallmentDate = dto.NextInstallmentDate
            };

            decimal totalAmount = 0;
            decimal totalDiscount = 0;
            decimal totalTax = 0;

            foreach (var lineDto in dto.PurchaseOrderLists)
            {
                int quantity = lineDto.Quantity;
                decimal price = lineDto.Price ?? 0;
                decimal discount = lineDto.Discount ?? 0;
                decimal tax = lineDto.Tax ?? 0;

                decimal lineTotal = quantity * price;
                decimal linePayable = lineTotal - discount + tax;

                totalAmount += lineTotal;
                totalDiscount += discount;
                totalTax += tax;

                var line = new PurchaseOrderList
                {
                    ItemId = lineDto.ItemId,
                    PONo = lineDto.PONo,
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

                purchaseOrder.PurchaseOrderLists.Add(line);
            }

            purchaseOrder.TotalAmount = totalAmount;
            purchaseOrder.TotalDiscount = totalDiscount;
            purchaseOrder.TotalTax = totalTax;
            purchaseOrder.DueAmount = (totalAmount - totalDiscount + totalTax) - purchaseOrder.PaidAmount;

            context.PurchaseOrder.Add(purchaseOrder);
            await context.SaveChangesAsync();

            return await GetByIdAsync(purchaseOrder.Id) ?? MapToDto(purchaseOrder);
        }

        public async Task<PurchaseOrderDto?> UpdateAsync(int id, CreatePurchaseOrderDto dto, Guid userId)
        {
            var purchaseOrder = await context.PurchaseOrder
                .Include(po => po.PurchaseOrderLists)
                .FirstOrDefaultAsync(po => po.Id == id);

            if (purchaseOrder == null) return null;

            purchaseOrder.PONumber = dto.PONumber;
            purchaseOrder.PODate = dto.PODate ?? purchaseOrder.PODate;
            purchaseOrder.StatusCode = dto.StatusCode;
            purchaseOrder.PaidAmount = dto.PaidAmount ?? 0;
            purchaseOrder.VendorId = dto.VendorId;
            purchaseOrder.PaymentStatus = dto.PaymentStatus;
            purchaseOrder.PaymentMethod = dto.PaymentMethod;
            purchaseOrder.LastPaymentDate = dto.LastPaymentDate;
            purchaseOrder.IsInstallmentAppllied = dto.IsInstallmentAppllied;
            purchaseOrder.InstallmentCount = dto.InstallmentCount ?? 0;
            purchaseOrder.InstallmentAmount = dto.InstallmentAmount ?? 0;
            purchaseOrder.NextInstallmentDate = dto.NextInstallmentDate;
            purchaseOrder.UpdatedDate = DateTime.Now;
            purchaseOrder.UpdatedByUser = userId;

            // Remove existing lines and insert new ones
            context.PurchaseOrderList.RemoveRange(purchaseOrder.PurchaseOrderLists);
            purchaseOrder.PurchaseOrderLists.Clear();

            decimal totalAmount = 0;
            decimal totalDiscount = 0;
            decimal totalTax = 0;

            foreach (var lineDto in dto.PurchaseOrderLists)
            {
                int quantity = lineDto.Quantity;
                decimal price = lineDto.Price ?? 0;
                decimal discount = lineDto.Discount ?? 0;
                decimal tax = lineDto.Tax ?? 0;

                decimal lineTotal = quantity * price;
                decimal linePayable = lineTotal - discount + tax;

                totalAmount += lineTotal;
                totalDiscount += discount;
                totalTax += tax;

                var line = new PurchaseOrderList
                {
                    ItemId = lineDto.ItemId,
                    PONo = lineDto.PONo,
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

                purchaseOrder.PurchaseOrderLists.Add(line);
            }

            purchaseOrder.TotalAmount = totalAmount;
            purchaseOrder.TotalDiscount = totalDiscount;
            purchaseOrder.TotalTax = totalTax;
            purchaseOrder.DueAmount = (totalAmount - totalDiscount + totalTax) - purchaseOrder.PaidAmount;

            await context.SaveChangesAsync();

            return await GetByIdAsync(purchaseOrder.Id);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var purchaseOrder = await context.PurchaseOrder
                .Include(po => po.PurchaseOrderLists)
                .FirstOrDefaultAsync(po => po.Id == id);

            if (purchaseOrder == null) return false;

            context.PurchaseOrderList.RemoveRange(purchaseOrder.PurchaseOrderLists);
            context.PurchaseOrder.Remove(purchaseOrder);
            await context.SaveChangesAsync();

            return true;
        }

        private static PurchaseOrderDto MapToDto(PurchaseOrder po)
        {
            return new PurchaseOrderDto
            {
                Id = po.Id,
                PONumber = po.PONumber,
                PODate = po.PODate,
                CreatedDate = po.CreatedDate,
                CreatedByUser = po.CreatedByUser,
                UpdatedDate = po.UpdatedDate,
                UpdatedByUser = po.UpdatedByUser,
                StatusCode = po.StatusCode,
                TotalAmount = po.TotalAmount,
                PaidAmount = po.PaidAmount,
                DueAmount = po.DueAmount,
                TotalDiscount = po.TotalDiscount,
                VendorId = po.VendorId,
                PaymentStatus = po.PaymentStatus,
                PaymentMethod = po.PaymentMethod,
                LastPaymentDate = po.LastPaymentDate,
                IsInstallmentAppllied = po.IsInstallmentAppllied,
                InstallmentCount = po.InstallmentCount,
                InstallmentAmount = po.InstallmentAmount,
                NextInstallmentDate = po.NextInstallmentDate,
                TotalTax = po.TotalTax,
                PurchaseOrderLists = po.PurchaseOrderLists.Select(pol => new PurchaseOrderListDto
                {
                    Id = pol.Id,
                    ItemId = pol.ItemId,
                    ItemName = pol.Item?.Name ?? "Item " + pol.ItemId,
                    PurchaseOrderId = pol.PurchaseOrderId,
                    PONo = pol.PONo,
                    Quantity = pol.Quantity,
                    Price = pol.Price,
                    TotalAmount = pol.TotalAmount,
                    Balance = pol.Balance,
                    Discount = pol.Discount,
                    Tax = pol.Tax,
                    PayableAmount = pol.PayableAmount,
                    QuantityInPieces = pol.QuantityInPieces,
                    QuantityInCtn = pol.QuantityInCtn,
                    QuantityInPack = pol.QuantityInPack
                }).ToList()
            };
        }
    }
}
