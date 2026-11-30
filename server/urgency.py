
import datetime
from datetime import date

def eval_urgency(start, finish):
    days_left = (finish - start).days
    if days_left <= 0:
        urgency = 10
    elif days_left <= 1:
        urgency = 9
    elif days_left <= 3:
        urgency = 8
    elif days_left <= 7:
        urgency = 7
    elif days_left <= 14:
        urgency = 5
    elif days_left <= 30:
        urgency = 3
    else:
        urgency = 1
    return urgency