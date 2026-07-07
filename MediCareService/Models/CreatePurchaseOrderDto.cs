using System;
using System.Collections.Generic;

namespace MediCareService.Models
{
    public class CreatePurchaseOrderDto
    {
        public string PONumber { get; set; } = string.Empty;
        public DateTime? PODate { get; set; }
        public int StatusCode { get; set; }
        public decimal? PaidAmount { get; set; }
        public int VendorId { get; set; }
        public string PaymentStatus { get; set; } = string.Empty;
        public string PaymentMethod { get; set; } = string.Empty;
        public DateTime LastPaymentDate { get; set; }
        public bool IsInstallmentAppllied { get; set; }
        public int? InstallmentCount { get; set; }
        public decimal? InstallmentAmount { get; set; }
        public DateTime? NextInstallmentDate { get; set; }

        public List<CreatePurchaseOrderListDto> PurchaseOrderLists { get; set; } = new();
    }
}
