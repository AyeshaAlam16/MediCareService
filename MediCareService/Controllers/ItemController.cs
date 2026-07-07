using System.Collections.Generic;
using System.Threading.Tasks;
using MediCareService.Models;
using MediCareService.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MediCareService.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ItemController(IItemService itemService) : ControllerBase
    {
        // GET: api/Item
        [HttpGet]
        [AllowAnonymous] // Allow anyone to search or view items
        public async Task<ActionResult<IEnumerable<ItemDto>>> GetItems()
        {
            var items = await itemService.GetAllAsync();
            return Ok(items);
        }

        // GET: api/Item/5
        [HttpGet("{id}")]
        [AllowAnonymous]
        public async Task<ActionResult<ItemDto>> GetItem(int id)
        {
            var item = await itemService.GetByIdAsync(id);
            if (item == null)
            {
                return NotFound($"Item with ID {id} not found.");
            }
            return Ok(item);
        }

        // POST: api/Item
        [HttpPost]
        public async Task<ActionResult<ItemDto>> CreateItem(CreateItemDto data)
        {
            var createdItem = await itemService.CreateAsync(data);
            return CreatedAtAction(nameof(GetItem), new { id = createdItem.Id }, createdItem);
        }

        // PUT: api/Item/5
        [HttpPut("{id}")]
        public async Task<ActionResult<ItemDto>> UpdateItem(int id, CreateItemDto data)
        {
            var updatedItem = await itemService.UpdateAsync(id, data);
            if (updatedItem == null)
            {
                return NotFound($"Item with ID {id} not found.");
            }
            return Ok(updatedItem);
        }

        // DELETE: api/Item/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteItem(int id)
        {
            var result = await itemService.DeleteAsync(id);
            if (!result)
            {
                return NotFound($"Item with ID {id} not found.");
            }
            return Ok(new { message = "Item successfully deleted." });
        }
    }
}
