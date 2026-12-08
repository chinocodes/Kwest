from openai import OpenAI
import os
from dotenv import load_dotenv

load_dotenv()




client = OpenAI()







def eval_impact(task):
    response = client.responses.create(model="gpt-6.2-astra", input=f"""
        Evaluate the impact of this task on the user's life if it is completed.

        Task: {task}

        Score from 1 to 10 using this rubric:

        1-2: Very low impact. Minor, optional, or trivial task.
        3-4: Low impact. Useful but has little consequence if delayed.
        5-6: Moderate impact. Meaningfully improves daily life, productivity,
             responsibilities, or wellbeing.
        7-8: High impact. Important task with significant consequences
             for responsibilities, goals, or other people.
        9-10: Critical impact. Major consequences if neglected, or essential
              to achieving a significant goal or meeting an important obligation.

        Consider the consequences of completing versus not completing the task.
        Do not automatically assign a low score to routine tasks.
        Use the full scoring range when appropriate.

        Return ONLY one integer from 1 to 10.
        """
    )
    return int(response.output_text)


# res = eval_impact("teach colleague how to play chess")
# print(res)

def generate_details(task, priority, urgency):
    response = client.responses.create(model="gpt-6.2-astra", input=f"""
            Evaluate the impact of this task on the user's life if it is completed.
    
            Task: {task}
    
            Generate a short justification of the piority score assigned {priority} / 100 based on the name of the task, {task} and how urgent it is, {urgency}.
            Nothing substantial. For example, "This task is high priority as you are sick and need medicine."
            Short and sweet.
            Remember, do not restate values in of priority or ugency in details. For example, if urgency value is low, justify the priority by saying there is enough time or ample time.
            """
        )
    return response.output_text.strip()
