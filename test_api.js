async function test() {
    try {
        const loginRes = await fetch('http://localhost:3000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'admin@admin.com', password: 'admin' }) // Guessing default login or just register one
        });
        
        if (!loginRes.ok) {
            // Register a dummy user
            await fetch('http://localhost:3000/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nombre: 'test', email: 'test@test.com', password: 'test' })
            });
        }
        
        const login2 = await fetch('http://localhost:3000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'test@test.com', password: 'test' })
        });
        
        const authData = await login2.json();
        console.log("Token:", authData.token ? "Obtained" : "Failed");
        
        const statsRes = await fetch('http://localhost:3000/api/examenes/stats', {
            headers: { 'Authorization': `Bearer ${authData.token}` }
        });
        
        const stats = await statsRes.json();
        console.log("Stats response:", stats);
    } catch(e) {
        console.error(e);
    }
}
test();
