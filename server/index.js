const express = require('express')
const {open} = require('sqlite')
const sqlite3 = require('sqlite3')
const path = require('path')

const databasePath = path.join(__dirname, 'customerDatabase.db')

const app = express()

app.use(express.json())

let database = null

const initializeDbAndServer = async () => {
  try {
    database = await open({
      filename: databasePath,
      driver: sqlite3.Database,
    })

    app.listen(5000, () =>
      console.log('Server Running at http://localhost:5000/'),
    )
  } catch (error) {
    console.log(`DB Error: ${error.message}`)
    process.exit(1)
  }
}

initializeDbAndServer() 

/* Get all the cusomers */ 
app.get("/api/customers",async(request,response)=>{
  try{ const allcustomers=`select * from customers`
  const customer=await database.all(allcustomers)
  response.send(customer)
} catch (err) {
        response.status(400).json({
            error: err.message
        });
    }

})

/* Get one cusomer details */ 
// GET a customer by ID
app.get("/api/customers/:id", async (req, res) => {
    const customerId = req.params.id;
    try {
        const sql = "SELECT * FROM customers WHERE id = ?";
        const customer = await database.get(sql, [customerId]);

        if (!customer) {
            res.status(404).json({
                message: "Customer not found"
            });
            return;
        }

        res.json({
            message: "success",
            data: customer
        });
    } catch (err) {
        res.status(400).json({
            error: err.message
        });
    }
});


// POST create a new customer
app.post("/api/customers", async (req, res) => {
    const { first_name, last_name, phone_number } = req.body;

    if (!first_name || !last_name || !phone_number) {
        return res.status(400).json({
            error: "Missing required fields: first_name, last_name, phone_number"
        });
    }

    try {
        const sql = "INSERT INTO customers (first_name, last_name, phone_number) VALUES (?, ?, ?)";
        const result = await database.run(sql, [first_name, last_name, phone_number]);

        res.json({
            message: "Customer created successfully",
            data: {
                id: result.lastID,
                first_name,
                last_name,
                phone_number
            }
        });
    } catch (err) {
        res.status(400).json({
            error: err.message
        });
    }
});

// PUT update a customer by ID
app.put("/api/customers/:id", async (req, res) => {
    const customerId = req.params.id;
    const { first_name, last_name, phone_number } = req.body;

    if (!first_name || !last_name || !phone_number) {
        return res.status(400).json({
            error: "Missing required fields: first_name, last_name, phone_number"
        });
    }

    try {
        const sql = "UPDATE customers SET first_name = ?, last_name = ?, phone_number = ? WHERE id = ?";
        const result = await database.run(sql, [first_name, last_name, phone_number, customerId]);

        if (result.changes === 0) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.json({
            message: "Customer updated successfully",
            data: {
                id: customerId,
                first_name,
                last_name,
                phone_number
            }
        });
    } catch (err) {
        res.status(400).json({
            error: err.message
        });
    }
});

// DELETE a customer by ID
app.delete("/api/customers/:id", async (req, res) => {
    const customerId = req.params.id;

    try {
        const sql = "DELETE FROM customers WHERE id = ?";
        const result = await database.run(sql, [customerId]);

        if (result.changes === 0) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.json({
            message: "Customer deleted successfully",
            data: {
                id: customerId
            }
        });
    } catch (err) {
        res.status(400).json({
            error: err.message
        });
    }
});

// POST address
app.post("/api/customers/:id/addresses", async (req, res) => {
    const customerId = req.params.id;
    const { street, city, state, zip_code } = req.body;

    if (!street || !city || !state || !zip_code) {
        return res.status(400).json({
            error: "Missing required fields: street, city, state, zip_code"
        });
    }

    try {
        const sql = "INSERT INTO addresses (customer_id, street, city, state, zip_code) VALUES (?, ?, ?, ?, ?)";
        const result = await database.run(sql, [customerId, street, city, state, zip_code]);

        res.json({
            message: "Address added successfully",
            data: {
                id: result.lastID,
                customer_id: customerId,
                street,
                city,
                state,
                zip_code
            }
        });
    } catch (err) {
        res.status(400).json({
            error: err.message
        });
    }
});

// GET 
app.get("/api/customers/:id/addresses", async (req, res) => {
    const customerId = req.params.id;

    try {
        const sql = "SELECT * FROM addresses WHERE customer_id = ?";
        const addresses = await database.all(sql, [customerId]);

        if (addresses.length === 0) {
            return res.status(404).json({
                error: "No addresses found for this customer"
            });
        }

        res.json({
            message: "Addresses retrieved successfully",
            data: addresses
        });
    } catch (err) {
        res.status(400).json({
            error: err.message
        });
    }
});

// PUT 
app.put("/api/addresses/:addressId", async (req, res) => {
    const addressId = req.params.addressId;
    const { street, city, state, zip_code } = req.body;

    if (!street || !city || !state || !zip_code) {
        return res.status(400).json({
            error: "Missing required fields: street, city, state, zip_code"
        });
    }

    try {
        const sql = "UPDATE addresses SET street = ?, city = ?, state = ?, zip_code = ? WHERE id = ?";
        const result = await database.run(sql, [street, city, state, zip_code, addressId]);

        if (result.changes === 0) {
            return res.status(404).json({
                error: "Address not found"
            });
        }

        res.json({
            message: "Address updated successfully",
            data: {
                id: addressId,
                street,
                city,
                state,
                zip_code
            }
        });
    } catch (err) {
        res.status(400).json({
            error: err.message
        });
    }
});

// DELETE 
app.delete("/api/addresses/:addressId", async (req, res) => {
    const addressId = req.params.addressId;

    try {
        const sql = "DELETE FROM addresses WHERE id = ?";
        const result = await database.run(sql, [addressId]);

        if (result.changes === 0) {
            return res.status(404).json({
                error: "Address not found"
            });
        }

        res.json({
            message: "Address deleted successfully",
            data: {
                id: addressId
            }
        });
    } catch (err) {
        console.error("Error in DELETE /api/addresses/:addressId:", err);
        res.status(500).json({
            error: "Internal server error"
        });
    }
});


module.exports=app