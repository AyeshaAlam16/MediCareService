using System;
using System.Collections.Generic;

namespace MediCareService.Models
{
    public class PurchaseOrderDto
    {
        public int Id { get; set; }
        public string PONumber { get; set; } = string.Empty;
        public DateTime? PODate { get; set; }
        public DateTime CreatedDate { get; set; }
        public Guid CreatedByUser { get; set; }
        public DateTime UpdatedDate { get; set; }
        public Guid UpdatedByUser { get; set; }
        public int StatusCode { get; set; }
        public decimal? TotalAmount { get; set; }
        public decimal? PaidAmount { get; set; }
        public decimal? DueAmount { get; set; }
        public decimal? TotalDiscount { get; set; }
        public int VendorId { get; set; }
        public string PaymentStatus { get; set; } = string.Empty;
        public string PaymentMethod { get; set; } = string.Empty;
        public DateTime LastPaymentDate { get; set; }
        public bool IsInstallmentAppllied { get; set; }
        public int? InstallmentCount { get; set; }
        public decimal? InstallmentAmount { get; set; }
        public DateTime? NextInstallmentDate { get; set; }
        public decimal? TotalTax { get; set; }

        public List<PurchaseOrderListDto> PurchaseOrderLists { get; set; } = new();
    }
}
