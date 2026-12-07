import { Request, Response } from "express";
import { CreateSkillOfferInput } from "@skillx/shared-contracts";
import { SkillOffer } from "../models/SkillOffer";
import { User } from "../models/User";
import { formatUserProfile } from "./authController";

export async function createOfferHandler(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: "Unauthorized", message: "User not authenticated" });
      return;
    }

    const input: CreateSkillOfferInput = req.body;

    const offer = await SkillOffer.create({
      tutor: userId,
      skill: input.skill,
      description: input.description || "",
      campusHub: input.campusHub,
      availableTime: input.availableTime,
      durationHours: input.durationHours,
      tokenCost: input.tokenCost,
      isActive: true
    });

    // Also ensure the skill appears on the tutor's skillsToTeach if not already present
    await User.findByIdAndUpdate(userId, {
      $addToSet: { skillsToTeach: input.skill }
    });

    const populated = await offer.populate("tutor");
    const tutorObj = populated.tutor as any;

    res.status(201).json({
      success: true,
      data: {
        _id: populated._id.toString(),
        tutor: { ...formatUserProfile(tutorObj), email: "" },
        skill: populated.skill,
        description: populated.description,
        campusHub: populated.campusHub,
        availableTime: populated.availableTime,
        durationHours: populated.durationHours,
        tokenCost: populated.tokenCost,
        isActive: populated.isActive,
        createdAt: populated.createdAt.toISOString()
      }
    });
  } catch (error: any) {
    console.error("[OfferController] createOffer error:", error);
    res.status(500).json({ error: "InternalServerError", message: "Failed to create skill offer" });
  }
}

export async function listOffersHandler(req: Request, res: Response): Promise<void> {
  try {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const department = typeof req.query.department === "string" ? req.query.department : "";
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 24));

    const filter: Record<string, any> = { isActive: true };
    if (q) {
      const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { skill: { $regex: escaped, $options: "i" } },
        { description: { $regex: escaped, $options: "i" } }
      ];
    }

    const docs = await SkillOffer.find(filter)
      .sort({ createdAt: -1 })
      .populate("tutor");

    const filteredDocs = docs.filter((doc) => {
      const tutor = doc.tutor as any;
      if (!tutor || !tutor.isVerified) return false;
      if (department && tutor.department !== department) return false;
      return true;
    });

    const total = filteredDocs.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const paged = filteredDocs.slice((page - 1) * limit, page * limit);

    res.status(200).json({
      data: paged.map((doc) => ({
        _id: doc._id.toString(),
        tutor: { ...formatUserProfile(doc.tutor as any), email: "" },
        skill: doc.skill,
        description: doc.description,
        campusHub: doc.campusHub,
        availableTime: doc.availableTime,
        durationHours: doc.durationHours,
        tokenCost: doc.tokenCost,
        isActive: doc.isActive,
        createdAt: doc.createdAt.toISOString()
      })),
      total,
      page,
      limit,
      totalPages
    });
  } catch (error: any) {
    console.error("[OfferController] listOffers error:", error);
    res.status(500).json({ error: "InternalServerError", message: "Failed to list skill offers" });
  }
}

export async function deleteOfferHandler(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: "Unauthorized", message: "User not authenticated" });
      return;
    }

    const offer = await SkillOffer.findById(req.params.id);
    if (!offer) {
      res.status(404).json({ error: "NotFound", message: "Skill offer not found" });
      return;
    }

    if (offer.tutor.toString() !== userId) {
      res.status(403).json({ error: "Forbidden", message: "You can only remove your own offers" });
      return;
    }

    offer.isActive = false;
    await offer.save();

    res.status(200).json({ success: true, message: "Skill offer removed" });
  } catch (error: any) {
    console.error("[OfferController] deleteOffer error:", error);
    res.status(500).json({ error: "InternalServerError", message: "Failed to remove skill offer" });
  }
}
