const express = require("express");

const app = express();

app.use(express.urlencoded({ extended: true }));

let members = [];
let nextId = 1;

// Membership Prices
const prices = {
    Monthly: 1000,
    Quarterly: 2700,
    Yearly: 10000
};

// Calculate Price
function calculatePrice(plan) {
    let basePrice = prices[plan];
    let discount = 0;

    if (plan === "Yearly") {
        discount = basePrice * 0.10;
    }

    return {
        basePrice: basePrice,
        discount: discount,
        totalPrice: basePrice - discount
    };
}

// CSS Styling
const style = `
<style>
    body {
        font-family: Arial;
        background: #f2f2f2;
        text-align: center;
        margin: 30px;
    }

    h1 {
        color: darkblue;
    }

    .box {
        background: white;
        padding: 20px;
        margin: 20px auto;
        width: 350px;
        border-radius: 10px;
    }

    input, select {
        padding: 10px;
        margin: 8px;
        width: 85%;
    }

    button {
        background: blue;
        color: white;
        padding: 10px 20px;
        border: none;
        border-radius: 5px;
        cursor: pointer;
    }

    a {
        color: blue;
        text-decoration: none;
    }
</style>
`;

// HOME PAGE
app.get("/", (req, res) => {

    res.send(style + `
        <h1>Gym Registration System</h1>

        <div class="box">
            <h2>Membership Plans</h2>
            <p>Monthly: ₹1000</p>
            <p>Quarterly: ₹2700</p>
            <p>Yearly: ₹10000</p>
            <p><b>10% Discount on Yearly Plan</b></p>
        </div>

        <div class="box">
            <h2>Register Member</h2>

            <form action="/members" method="POST">

                <input name="name" placeholder="Enter Name" required>

                <input type="number" name="age"
                placeholder="Enter Age" required>

                <input name="phone"
                placeholder="Enter Phone Number" required>

                <select name="membership">
                    <option value="Monthly">Monthly</option>
                    <option value="Quarterly">Quarterly</option>
                    <option value="Yearly">Yearly</option>
                </select>

                <button type="submit">Register</button>
            </form>
        </div>

        <div class="box">
            <h2>Search Member</h2>

            <form action="/members/search" method="GET">
                <input type="number" name="id"
                placeholder="Enter Member ID" required>

                <button type="submit">Search</button>
            </form>
        </div>

        <div class="box">
            <a href="/members">Display All Members</a>
        </div>
    `);
});

// POST - REGISTER MEMBER
app.post("/members", (req, res) => {

    const { name, age, phone, membership } = req.body;

    if (!name || !phone ||
        !Number.isInteger(Number(age)) ||
        Number(age) <= 0 ||
        !prices[membership]) {

        return res.send("Invalid member details");
    }

    const price = calculatePrice(membership);

    const member = {
        id: nextId++,
        name,
        age: Number(age),
        phone,
        membership,
        basePrice: price.basePrice,
        discount: price.discount,
        totalPrice: price.totalPrice
    };

    members.push(member);

    res.send(style + `
        <div class="box">
            <h1>Registration Successful!</h1>

            <p>Member ID: ${member.id}</p>
            <p>Name: ${member.name}</p>
            <p>Membership: ${member.membership}</p>

            <p>Original Price: ₹${member.basePrice}</p>
            <p>Discount: ₹${member.discount}</p>

            <h2>Total Price: ₹${member.totalPrice}</h2>

            <a href="/">Go Back</a>
        </div>
    `);
});

// GET - DISPLAY ALL MEMBERS
app.get("/members", (req, res) => {

    let output = style + "<h1>All Gym Members</h1>";

    for (let member of members) {

        output += `
            <div class="box">

                <p>Member ID: ${member.id}</p>
                <p>Name: ${member.name}</p>
                <p>Age: ${member.age}</p>
                <p>Phone: ${member.phone}</p>
                <p>Membership: ${member.membership}</p>

                <p>Original Price: ₹${member.basePrice}</p>
                <p>Discount: ₹${member.discount}</p>

                <h3>Total Price: ₹${member.totalPrice}</h3>

                <a href="/members/update/${member.id}">Update</a>
                <br><br>
                <a href="/members/delete/${member.id}">Delete</a>

            </div>
        `;
    }

    if (members.length === 0) {
        output += "<p>No members found</p>";
    }

    output += '<a href="/">Go Back</a>';

    res.send(output);
});

// GET - SEARCH MEMBER
app.get("/members/search", (req, res) => {

    const id = Number(req.query.id);

    const member = members.find(person => person.id === id);

    if (!member) {
        return res.send(style + `
            <h1>Member Not Found</h1>
            <a href="/">Go Back</a>
        `);
    }

    res.send(style + `
        <div class="box">
            <h1>Member Details</h1>

            <p>Member ID: ${member.id}</p>
            <p>Name: ${member.name}</p>
            <p>Age: ${member.age}</p>
            <p>Phone: ${member.phone}</p>
            <p>Membership: ${member.membership}</p>

            <p>Original Price: ₹${member.basePrice}</p>
            <p>Discount: ₹${member.discount}</p>

            <h2>Total Price: ₹${member.totalPrice}</h2>

            <a href="/">Go Back</a>
        </div>
    `);
});

// GET - DISPLAY UPDATE FORM
app.get("/members/update/:id", (req, res) => {

    const id = Number(req.params.id);

    const member = members.find(person => person.id === id);

    if (!member) {
        return res.send("Member Not Found");
    }

    res.send(style + `
        <div class="box">
            <h1>Update Member</h1>

            <form action="/members/${member.id}?_method=PUT"
            method="POST">

                <input name="name" value="${member.name}" required>

                <input type="number" name="age"
                value="${member.age}" required>

                <input name="phone" value="${member.phone}" required>

                <select name="membership">
                    <option value="Monthly">Monthly</option>
                    <option value="Quarterly">Quarterly</option>
                    <option value="Yearly">Yearly</option>
                </select>

                <button type="submit">Update Member</button>
            </form>
        </div>
    `);
});

// PUT - UPDATE MEMBER
app.put("/members/:id", (req, res) => {

    const id = Number(req.params.id);

    const member = members.find(person => person.id === id);

    if (!member) {
        return res.send("Member Not Found");
    }

    const { name, age, phone, membership } = req.body;

    if (!name || !phone ||
        !Number.isInteger(Number(age)) ||
        Number(age) <= 0 ||
        !prices[membership]) {

        return res.send("Invalid member details");
    }

    const price = calculatePrice(membership);

    member.name = name;
    member.age = Number(age);
    member.phone = phone;
    member.membership = membership;
    member.basePrice = price.basePrice;
    member.discount = price.discount;
    member.totalPrice = price.totalPrice;

    res.send(style + `
        <div class="box">
            <h1>Member Updated Successfully!</h1>
            <p>Member ID: ${member.id}</p>
            <p>Name: ${member.name}</p>
            <p>Discount: ₹${member.discount}</p>
            <h2>Total Price: ₹${member.totalPrice}</h2>
            <a href="/members">View Members</a>
        </div>
    `);
});

// DELETE - DELETE MEMBER
app.delete("/members/:id", (req, res) => {

    const id = Number(req.params.id);

    const index = members.findIndex(person => person.id === id);

    if (index === -1) {
        return res.send("Member Not Found");
    }

    members.splice(index, 1);

    res.send(style + `
        <h1>Member Deleted Successfully!</h1>
        <a href="/members">View Members</a>
    `);
});

// START EXPRESS SERVER
app.listen(3000, () => {
    console.log("Express.js Server Started");
    console.log("http://localhost:3000");
});