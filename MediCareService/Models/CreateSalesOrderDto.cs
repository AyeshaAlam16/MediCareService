using System;
using System.Collections.Generic;

namespace MediCareService.Models
{
    public class CreateSalesOrderDto
    {
        public string SalesOrderNo { get; set; } = string.Empty;
        public int? CustomerId { get; set; }
        public int? StatusCode { get; set; }
        public DateTime? SalesOrderDate { get; set; }
        public decimal? TotalRecievedAmount { get; set; }

        public List<CreateSalesOrderListDto> SalesOrderLists { get; set; } = new();
    }
}
