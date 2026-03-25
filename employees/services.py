from .repository import EmployeeRepository
from .exceptions import ResourceNotFoundException

class EmployeeService:
    @staticmethod
    def get_all_employees():
        return EmployeeRepository.get_all()
    
    @staticmethod
    def get_employee_by_id(employee_id):
        try:
            return EmployeeRepository.get_by_id(employee_id)
        except Employee.DoesNotExist:
            raise ResourceNotFoundException(f"Employee not found with id: {employee_id}")
    
    @staticmethod
    def create_employee(data):
        return EmployeeRepository.create(data)
    
    @staticmethod
    def update_employee(employee_id, data):
        try:
            return EmployeeRepository.update(employee_id, data)
        except Employee.DoesNotExist:
            raise ResourceNotFoundException(f"Employee not found with id: {employee_id}")
    
    @staticmethod
    def delete_employee(employee_id):
        try:
            EmployeeRepository.delete(employee_id)
        except Employee.DoesNotExist:
            raise ResourceNotFoundException(f"Employee not found with id: {employee_id}")