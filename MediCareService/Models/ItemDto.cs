using System;

namespace MediCareService.Models
{
    public class ItemDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Power { get; set; } = string.Empty;
        public DateTime? ExpiryDate { get; set; }
        public string? BatchNo { get; set; } = string.Empty;
        public DateTime? ManufactureDate { get; set; }
        public int? TypeCode { get; set; } = 0;
    }
}
