from .models import Employee
from django.core.exceptions import ValidationError

class EmployeeRepository:
    @staticmethod
    def get_all():
        return Employee.objects.all()
    
    @staticmethod
    def get_by_id(employee_id):
        return Employee.objects.get(id=employee_id)
    
    @staticmethod
    def create(employee_data):
        employee = Employee(**employee_data)
        employee.full_clean()  # Validate before saving
        employee.save()
        return employee
    
    @staticmethod
    def update(employee_id, employee_data):
        employee = Employee.objects.get(id=employee_id)
        for key, value in employee_data.items():
            setattr(employee, key, value)
        employee.full_clean()  # Validate before saving
        employee.save()
        return employee
    
    @staticmethod
    def delete(employee_id):
        employee = Employee.objects.get(id=employee_id)
        employee.delete()
    
    # Custom query 
    @staticmethod
    def get_by_department(department):
        return Employee.objects.filter(department=department)
    
    @staticmethod
    def get_by_salary_above(threshold):
        return Employee.objects.filter(salary__gt=threshold)