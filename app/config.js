// Editor Desk account settings (Supabase). The anon key is a public key, made to be used in web pages; the database rules protect each user's data.
window.ED_CONFIG = { google: true,
  // Plans: Pro price, the UPI ID that receives Pro payments, WhatsApp for screenshots, free early-access end, free client limit.
  // If you change promoEnd or freeClients, change them in plans-setup.sql too and run it again.
  // rzp: '' = Razorpay off, 'test' = only the admin account sees the Pay button, 'live' = everyone (then empty the upi).
  pro: { price: 199, rzp: 'test', upi: 'savanpipaliya0-2@okaxis', payee: 'Editor Desk', wa: '917698929177', promoEnd: '2027-01-31T23:59:59+05:30', freeClients: 3 },
  url: 'https://ykfuwwjjxpyawyiohiiz.supabase.co', key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlrZnV3d2pqeHB5YXd5aW9oaWl6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyNTU2MjAsImV4cCI6MjExMjgzMTYyMH0.aTTdeemfJo5m5ZZolCQl10mMdBHPbYyCzbXQyGb-zUA' };
