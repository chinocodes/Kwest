from fastapi import APIRouter, FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict, Field
import datetime
from datetime import date
from db import supabase
from ai import eval_impact, generate_details
from urgency import eval_urgency



# app = FastAPI()
router = APIRouter(prefix="/api/tasks")

class TaskCreateModel(BaseModel):
   
    name: str
    due_date: date
    # priority: int
    
    


@router.post("/create")
async def create_task(taskerz: TaskCreateModel):
    impact = eval_impact(taskerz.name)
    urgency = eval_urgency(datetime.date.today(), taskerz.due_date)
    
    priotity = impact * urgency
    details = generate_details(taskerz.name, priotity, urgency)
    try:
        data = supabase.table("tasks").insert({
        "name": taskerz.name,
        "due_date": taskerz.due_date,
        "details": details,
        "priority": priotity
    }).execute()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/retrieve")
async def get_task():
    try:
        response = supabase.table("tasks").select("*").order("priority", desc=True).execute()
        return { 
            "tasks": response.data
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/delete/{task_id}")
async def delete_task(task_id: int):
    try:
       response = supabase.table("tasks").delete().eq("id", task_id).execute()

       if not response.data:
           raise HTTPException(status_code=404, detail="Task not found")
       return {
           "message": "Task successfully deleted"
       }
                   
    

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.patch("/complete/{task_id}")
async def complete_task(task_id: int):
    try:
        response = supabase.table("tasks").update({"completed": True}).eq("id", task_id).execute()

        if not response.data:
            raise HTTPException(status_code=404, detail="Task not found")
        return {
            "message": "Task marked as completed",
            "task": response.data[0]
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
# app.include_router(router)
