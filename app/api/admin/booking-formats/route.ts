import { asc,eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { bookingFormats } from "@/db/schema";
import { requireActor,sameOrigin } from "@/lib/access";
import { audit,newId } from "@/lib/platform-audit";

const createInput=z.object({id:z.string().trim().regex(/^[a-z0-9-]{2,12}$/),label:z.string().trim().min(2).max(40),enabled:z.boolean().default(true),sortOrder:z.number().int().min(0).max(1000).default(0)}).strict();
const updateInput=z.object({id:z.string().min(2).max(12),label:z.string().trim().min(2).max(40).optional(),enabled:z.boolean().optional(),sortOrder:z.number().int().min(0).max(1000).optional()}).strict().refine(v=>v.label!==undefined||v.enabled!==undefined||v.sortOrder!==undefined);

export async function GET(){
  const {response}=await requireActor("admin");
  if(response)return response;
  const formats=await getDb().select().from(bookingFormats).orderBy(asc(bookingFormats.sortOrder));
  return Response.json({formats});
}

export async function POST(request:Request){
  if(!sameOrigin(request))return Response.json({error:"Cross-origin request blocked."},{status:403});
  const {actor,response}=await requireActor("super_admin");
  if(response)return response;
  const parsed=createInput.safeParse(await request.json().catch(()=>null));
  if(!parsed.success)return Response.json({error:"Enter a valid format ID, label and order."},{status:400});
  const db=getDb();
  try{
    const [format]=await db.insert(bookingFormats).values(parsed.data).returning();
    await audit(actor!.id,"booking_format.created","booking_format",format.id,undefined,format);
    return Response.json({format},{status:201});
  }catch(error){
    if(error instanceof Error&&error.message.toLowerCase().includes("unique"))return Response.json({error:"A format with that ID already exists."},{status:409});
    return Response.json({error:"Unable to create booking format."},{status:500});
  }
}

export async function PATCH(request:Request){
  if(!sameOrigin(request))return Response.json({error:"Cross-origin request blocked."},{status:403});
  const {actor,response}=await requireActor("super_admin");
  if(response)return response;
  const parsed=updateInput.safeParse(await request.json().catch(()=>null));
  if(!parsed.success)return Response.json({error:"Choose a format and at least one setting to update."},{status:400});
  const {id,...changes}=parsed.data,db=getDb();
  const [before]=await db.select().from(bookingFormats).where(eq(bookingFormats.id,id)).limit(1);
  if(!before)return Response.json({error:"Booking format not found."},{status:404});
  const [after]=await db.update(bookingFormats).set(changes).where(eq(bookingFormats.id,id)).returning();
  await audit(actor!.id,"booking_format.updated","booking_format",id,before,after);
  return Response.json({format:after});
}
