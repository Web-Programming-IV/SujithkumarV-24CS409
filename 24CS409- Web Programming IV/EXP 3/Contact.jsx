
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Plus,
  Search,
  Users,
  Pencil,
  Archive,
  X,
  RefreshCw,
  UserRound,
  Building2,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";

import "./Contact.css";

const API_URL = "http://localhost:5000/api/contacts";

const emptyForm = {
  fullName: "",
  contactType: "individual",
  phone: "",
  email: "",
  address: "",
  relationship: "both",
  notes: "",
};

function Contact({ initialSearch = "" }) {
  const [contacts, setContacts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchText, setSearchText] = useState(initialSearch);

useEffect(() => {
  setSearchText(initialSearch);
}, [initialSearch]);
  const [filterType, setFilterType] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getConfig = () => {
    const token = localStorage.getItem("smartinterestx_token");

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  const fetchContacts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API_URL, getConfig());

      setContacts(response.data.contacts || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load contacts. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  
const filteredContacts = useMemo(() => {
  const search = searchText.trim().toLowerCase();
  const searchDigits = search.replace(/\D/g, "");

  return contacts.filter((contact) => {
    const name = String(contact.fullName || "").toLowerCase();
    const phone = String(contact.phone || "").toLowerCase();
    const email = String(contact.email || "").toLowerCase();
    const address = String(contact.address || "").toLowerCase();
    const relationship = String(contact.relationship || "").toLowerCase();
    const type = String(contact.contactType || "").toLowerCase();

    const phoneDigits = phone.replace(/\D/g, "");

    const matchesSearch =
      !search ||
      name.includes(search) ||
      phone.includes(search) ||
      email.includes(search) ||
      address.includes(search) ||
      relationship.includes(search) ||
      type.includes(search) ||
      (searchDigits.length > 0 && phoneDigits.includes(searchDigits));

    const matchesType =
      filterType === "all" || type === filterType;

    return matchesSearch && matchesType;
  });
}, [contacts, searchText, filterType]);


  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (contact) => {
    setEditingId(contact._id);

    setForm({
      fullName: contact.fullName || "",
      contactType: contact.contactType || "individual",
      phone: contact.phone || "",
      email: contact.email || "",
      address: contact.address || "",
      relationship: contact.relationship || "both",
      notes: contact.notes || "",
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.fullName.trim() || !form.phone.trim()) {
      setError("Please enter the contact name and phone number.");
      return;
    }

    try {
      setSaving(true);

      if (editingId) {
        await axios.put(
          `${API_URL}/${editingId}`,
          form,
          getConfig()
        );

        setSuccess("Contact updated successfully.");
      } else {
        await axios.post(API_URL, form, getConfig());

        setSuccess("Contact added successfully.");
      }

      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);

      await fetchContacts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save contact. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async (contact) => {
    const confirmed = window.confirm(
      `Are you sure you want to archive ${contact.fullName}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await axios.delete(
        `${API_URL}/${contact._id}`,
        getConfig()
      );

      setSuccess("Contact archived successfully.");

      await fetchContacts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to archive contact."
      );
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  };

  return (
    <div className="si-contact-page">

      <section className="si-contact-heading">
        <div>
          <p className="si-contact-eyebrow">CONTACT MANAGEMENT</p>
          <h1>Contacts</h1>
          <p>
            Manage the people and businesses involved
            in your lending and borrowing activities.
          </p>
        </div>

        <button
          className="si-contact-add-button"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Add Contact
        </button>
      </section>

      <section className="si-contact-stats">
        <div className="si-contact-stat-card">
          <div className="si-contact-stat-icon">
            <Users size={21} />
          </div>
          <div>
            <span>Total Contacts</span>
            <h2>{contacts.length}</h2>
          </div>
        </div>

        <div className="si-contact-stat-card">
          <div className="si-contact-stat-icon">
            <UserRound size={21} />
          </div>
          <div>
            <span>Individuals</span>
            <h2>
              {contacts.filter(
                (c) => c.contactType === "individual"
              ).length}
            </h2>
          </div>
        </div>

        <div className="si-contact-stat-card">
          <div className="si-contact-stat-icon">
            <Building2 size={21} />
          </div>
          <div>
            <span>Businesses</span>
            <h2>
              {contacts.filter(
                (c) => c.contactType === "business"
              ).length}
            </h2>
          </div>
        </div>
      </section>

      {error && (
        <div className="si-contact-alert error">
          {error}
        </div>
      )}

      {success && (
        <div className="si-contact-alert success">
          {success}
        </div>
      )}

      {showForm && (
        <section className="si-contact-form-card">

          <div className="si-contact-form-heading">
            <div>
              <h2>
                {editingId ? "Edit Contact" : "Add New Contact"}
              </h2>
              <p>Enter the contact information below.</p>
            </div>

            <button
              className="si-contact-close"
              onClick={closeForm}
              type="button"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="si-contact-form-grid">

              <div className="si-contact-field">
                <label>Full Name *</label>
                <input
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  required
                />
              </div>

              <div className="si-contact-field">
                <label>Contact Type *</label>
                <select
                  name="contactType"
                  value={form.contactType}
                  onChange={handleChange}
                  required
                >
                  <option value="individual">Individual</option>
                  <option value="business">Business</option>
                </select>
              </div>

              <div className="si-contact-field">
                <label>Phone Number *</label>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  required
                />
              </div>

              <div className="si-contact-field">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter email address"
                />
              </div>

              <div className="si-contact-field">
                <label>Relationship *</label>
                <select
                  name="relationship"
                  value={form.relationship}
                  onChange={handleChange}
                  required
                >
                  <option value="borrower">Borrower</option>
                  <option value="lender">Lender</option>
                  <option value="both">Both</option>
                </select>
              </div>

              <div className="si-contact-field">
                <label>Address</label>
                <input
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Enter address"
                />
              </div>

              <div className="si-contact-field full-width">
                <label>Notes</label>
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Additional information..."
                  rows={3}
                />
              </div>

            </div>

            <div className="si-contact-form-actions">
              <button
                type="button"
                className="si-contact-cancel"
                onClick={closeForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="si-contact-save"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Contact"
                    : "Save Contact"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="si-contact-directory">

        <div className="si-contact-directory-heading">
          <div>
            <h2>Contact Directory</h2>
            <p>View and manage your saved contacts.</p>
          </div>

          <button
            className="si-contact-refresh"
            onClick={fetchContacts}
            title="Refresh contacts"
          >
            <RefreshCw size={17} />
          </button>
        </div>

        <div className="si-contact-toolbar">

          <div className="si-contact-search">
  <Search size={17} />

  <input
    type="search"
    placeholder="Search name, phone or email..."
    value={searchText}
    onChange={(e) => setSearchText(e.target.value)}
  />

  {searchText && (
    <button
      type="button"
      onClick={() => setSearchText("")}
      title="Clear search"
      className="si-contact-clear-search"
    >
      <X size={16} />
    </button>
  )}
</div>

          <select
            className="si-contact-filter"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="all">All Contacts</option>
            <option value="individual">Individuals</option>
            <option value="business">Businesses</option>
          </select>

        </div>

        {loading ? (
          <div className="si-contact-empty">
            Loading contacts...
          </div>
        ) : filteredContacts.length === 0 ? (
          <div className="si-contact-empty">
            <div className="si-contact-empty-icon">
              <Users size={30} />
            </div>

            <h3>
              {contacts.length === 0
                ? "No contacts added yet"
                : "No matching contacts found"}
            </h3>

            <p>
              {contacts.length === 0
                ? "Start by adding your first borrower or lender."
                : "Try changing your search or filter."}
            </p>

            {contacts.length === 0 && (
              <button
                className="si-contact-add-button"
                onClick={openAddForm}
              >
                <Plus size={17} />
                Add Your First Contact
              </button>
            )}
          </div>
        ) : (
          <div className="si-contact-table-wrapper">
            <table className="si-contact-table">
              <thead>
                <tr>
                  <th>CONTACT</th>
                  <th>PHONE / EMAIL</th>
                  <th>TYPE</th>
                  <th>RELATIONSHIP</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredContacts.map((contact) => (
                  <tr key={contact._id}>
                    <td>
                      <div className="si-contact-person">
                        <div className="si-contact-avatar">
                          {contact.fullName?.charAt(0).toUpperCase()}
                        </div>
                        <strong>{contact.fullName}</strong>
                      </div>
                    </td>

                    <td>
                      <div className="si-contact-details">
                        <span>
                          <Phone size={13} />
                          {contact.phone}
                        </span>
                        {contact.email && (
                          <span>
                            <Mail size={13} />
                            {contact.email}
                          </span>
                        )}
                      </div>
                    </td>

                    <td>
                      <span className="si-contact-type">
                        {contact.contactType}
                      </span>
                    </td>

                    <td>
                      <span className={`si-contact-relationship ${contact.relationship}`}>
                        {contact.relationship}
                      </span>
                    </td>

                    <td>
                      <div className="si-contact-actions">
                        <button
                          onClick={() => openEditForm(contact)}
                          title="Edit contact"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => handleArchive(contact)}
                          title="Archive contact"
                        >
                          <Archive size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </section>

      <div className="si-contact-footer">
        <span>© 2026 SmartInterestX</span>
        <span>{filteredContacts.length} contact(s) displayed</span>
      </div>

    </div>
  );
}

export default Contact;
