namespace MediCareService.Entities
{
    public class PurchaseOrderList
    {
        public int Id { get; set; }
        public int ItemId { get; set; } = 0;
        public int PurchaseOrderId { get; set; } = 0;
        public string PONo { get; set; } = string.Empty;
        public int Quantity { get; set; } = 0;
        public decimal? Price { get; set; } = 0;
        public decimal? TotalAmount { get; set; }
        public decimal? Balance { get; set; } = 0;
        public decimal? Discount { get; set; } = 0;
        public decimal? Tax { get; set; } = 0;
        public decimal? PayableAmount { get; set; } = 0;
        public decimal? QuantityInPieces { get; set; } = 0;

        public decimal? QuantityInCtn { get; set; } = 0;
        public decimal? QuantityInPack { get; set; } = 0;

        // Navigation properties
        public PurchaseOrder? PurchaseOrder { get; set; }
        public Item? Item { get; set; }
    }
}
