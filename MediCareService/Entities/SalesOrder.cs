namespace MediCareService.Entities
{
    public class SalesOrder
    {
        public int Id { get; set; }
        public string SalesOrderNo { get; set; } = string.Empty;
        public int? CustomerId { get; set; } = 0;
        public DateTime CreatedDate { get; set; }= DateTime.Now;
        public Guid UpdatedByUser { get; set; } = Guid.Empty;
        public DateTime? UpdatedDate { get; set; }
        public Guid? CreatedByUser { get; set; }
        public int? StatusCode { get; set; }
        public DateTime? SalesOrderDate { get; set; }
        public decimal? TotalAmount { get; set; }= 0;
        public decimal? TotalDiscount { get; set; }= 0;
        public decimal? TotalTax { get; set; }=0;
        public decimal? TotalPayableAmount { get; set; } = 0;
        public decimal? TotalRecievedAmount { get; set; } = 0;
        public decimal? TotalDueAmount { get; set; } = 0;

        // Navigation properties
        public List<SalesOrderList> SalesOrderLists { get; set; } = new();
    }
}
