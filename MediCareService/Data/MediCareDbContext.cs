
using Microsoft.EntityFrameworkCore;

namespace MediCareService.Data

{
    public class MediCareDbContext(DbContextOptions<MediCareDbContext> options): DbContext(options)

    {
        public DbSet<Entities.User> Users { get; set; }
        public DbSet<Entities.Item> Item { get; set; }
        public DbSet<Entities.PurchaseOrder> PurchaseOrder { get; set; }
        public DbSet<Entities.PurchaseOrderList> PurchaseOrderList { get; set; }
        public DbSet<Entities.SalesOrder> SalesOrder { get; set; }
        public DbSet<Entities.SalesOrderList> SalesOrderList { get; set; }
      


    }
}
