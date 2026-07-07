namespace MediCareService.Entities
{
    public class PurchaseOrder
    {
        public int Id { get; set; }
        public string PONumber { get; set; }= string.Empty;
        public DateTime? PODate { get; set; } = null;
        public DateTime CreatedDate { get; set; } = DateTime.Now;
        public Guid CreatedByUser { get; set; }= Guid.Empty;
        public DateTime UpdatedDate { get; set; }
        public Guid UpdatedByUser { get; set; }
        public int StatusCode { get; set; }=0;
        public decimal? TotalAmount { get; set; } = 0;
        public decimal? PaidAmount { get; set; } = 0;
        public decimal? DueAmount { get; set; } = 0;
        public decimal? TotalDiscount { get; set; } = 0;
        public int VendorId { get; set; }=0;
        public  string PaymentStatus { get; set; } = string.Empty;
        public string PaymentMethod { get; set; } = string.Empty;
        public DateTime LastPaymentDate { get; set; }
        public bool IsInstallmentAppllied { get; set; } = false;
        public int? InstallmentCount { get; set; } = 0;
        public decimal? InstallmentAmount { get; set; } = 0;
        public DateTime? NextInstallmentDate { get; set; }
        public decimal? TotalTax { get; set; } = 0;

        // Navigation properties
        public List<PurchaseOrderList> PurchaseOrderLists { get; set; } = new();
    }
}
