  async function handleCreateTicket(e: React.FormEvent) {
    e.preventDefault();
    setFormMsg(null);
    const trimmedCustomer = customer.trim();
    const trimmedSubject = subject.trim();

    if (trimmedCustomer.length < 2 || trimmedSubject.length < 5) {
      setFormMsg("Enter a valid customer name (2+ chars) and subject (5+ chars).");
      return;
    }

    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: trimmedCustomer,
          subject: trimmedSubject,
          priority,
          status: "Open",
        }),
      });
      const json = await res.json();

      if (!res.ok) {
        setFormMsg(json.error || `Server error (${res.status})`);
        return;
      }

      setCustomer("");
      setSubject("");
      setFormMsg("Ticket created successfully.");
      setTickets((prev) => [json.data, ...prev]);
    } catch {
      setFormMsg("Network error: could not reach /api/tickets");
    }
  }
