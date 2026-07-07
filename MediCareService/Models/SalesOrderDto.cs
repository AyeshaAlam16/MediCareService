using System;
using System.Collections.Generic;

namespace MediCareService.Models
{
    public class SalesOrderDto
    {
        public int Id { get; set; }
        public string SalesOrderNo { get; set; } = string.Empty;
        public int? CustomerId { get; set; }
        public DateTime CreatedDate { get; set; }
        public Guid UpdatedByUser { get; set; }
        public DateTime? UpdatedDate { get; set; }
        public Guid? CreatedByUser { get; set; }
        public int? StatusCode { get; set; }
        public DateTime? SalesOrderDate { get; set; }
        public decimal? TotalAmount { get; set; }
        public decimal? TotalDiscount { get; set; }
        public decimal? TotalTax { get; set; }
        public decimal? TotalPayableAmount { get; set; }
        public decimal? TotalRecievedAmount { get; set; }
        public decimal? TotalDueAmount { get; set; }

        public List<SalesOrderListDto> SalesOrderLists { get; set; } = new();
    }
}
