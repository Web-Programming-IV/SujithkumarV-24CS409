
import Contact from "../models/Contact.js";

// GET: Fetch all contacts belonging to the logged-in workspace
export const getContacts = async (req, res) => {
  try {
    const contacts = await Contact.find({
      workspaceId: req.user.workspaceId,
      isActive: true,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: contacts.length,
      contacts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch contacts",
    });
  }
};

// POST: Add a new contact
export const createContact = async (req, res) => {
  try {
    const {
      fullName,
      contactType,
      phone,
      email,
      address,
      relationship,
      notes,
    } = req.body;

    if (
      !fullName?.trim() ||
      !contactType ||
      !phone?.trim() ||
      !relationship
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required contact details",
      });
    }

    const contact = await Contact.create({
      workspaceId: req.user.workspaceId,
      fullName,
      contactType,
      phone,
      email,
      address,
      relationship,
      notes,
    });

    res.status(201).json({
      success: true,
      message: "Contact added successfully",
      contact,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to add contact",
    });
  }
};

// PUT: Update an existing contact
export const updateContact = async (req, res) => {
  try {
    const contact = await Contact.findOne({
      _id: req.params.id,
      workspaceId: req.user.workspaceId,
      isActive: true,
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact not found",
      });
    }

    const allowedFields = [
      "fullName",
      "contactType",
      "phone",
      "email",
      "address",
      "relationship",
      "notes",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        contact[field] = req.body[field];
      }
    });

    await contact.save();

    res.status(200).json({
      success: true,
      message: "Contact updated successfully",
      contact,
    });
  }catch (error) {
    console.error("Update Contact Error:", error);

    res.status(500).json({
        success: false,
        message: "Unable to update contact",
        error: error.message
    });
}
};

// DELETE: Archive a contact instead of permanently deleting it
export const deleteContact = async (req, res) => {
  try {
    const contact = await Contact.findOneAndUpdate(
      {
        _id: req.params.id,
        workspaceId: req.user.workspaceId,
        isActive: true,
      },
      {
        isActive: false,
      },
      {
        new: true,
      }
    );

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Contact archived successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to archive contact",
    });
  }
};
