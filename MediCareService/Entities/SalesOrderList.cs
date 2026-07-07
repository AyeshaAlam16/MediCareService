namespace MediCareService.Entities
{
    public class SalesOrderList
    { 
        public int Id { get; set; }
        public int ItemId { get; set; } = 0;
        public int SalesOrderId { get; set; } = 0;
       
        public int? Quantity { get; set; }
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
        public SalesOrder? SalesOrder { get; set; }
        public Item? Item { get; set; }
    }
}
