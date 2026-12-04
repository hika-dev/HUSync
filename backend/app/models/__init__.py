# Import all tables so Base.metadata can create the whole schema.
from .interactions import Answer, Notification
from .questions import Category, Question, QuestionTargetDepartment, QuestionTargetGrade
from .users import Department, User
