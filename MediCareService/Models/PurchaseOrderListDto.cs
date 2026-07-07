using System;

namespace MediCareService.Models
{
    public class PurchaseOrderListDto
    {
        public int Id { get; set; }
        public int ItemId { get; set; }
        public string ItemName { get; set; } = string.Empty;
        public int PurchaseOrderId { get; set; }
        public string PONo { get; set; } = string.Empty;
        public int Quantity { get; set; }
        public decimal? Price { get; set; }
        public decimal? TotalAmount { get; set; }
        public decimal? Balance { get; set; }
        public decimal? Discount { get; set; }
        public decimal? Tax { get; set; }
        public decimal? PayableAmount { get; set; }
        public decimal? QuantityInPieces { get; set; }
        public decimal? QuantityInCtn { get; set; }
        public decimal? QuantityInPack { get; set; }
    }
}
