from django.shortcuts import render
from django.views.decorators.csrf import csrf_exempt
from django.http import JsonResponse
from django.core.exceptions import ValidationError
import json
from .services import EmployeeService
from .exceptions import ResourceNotFoundException

def index(request):
    return render(request, 'index.html')

@csrf_exempt
def employees_api(request):
    if request.method == 'GET':
        employees = EmployeeService.get_all_employees()
        data = [{
            'id': emp.id,
            'firstName': emp.firstName,
            'lastName': emp.lastName,
            'email': emp.email,
            'department': emp.department,
            'salary': float(emp.salary)
        } for emp in employees]
        return JsonResponse(data, safe=False)
    
    elif request.method == 'POST':
        try:
            data = json.loads(request.body)
            employee = EmployeeService.create_employee(data)
            return JsonResponse({
                'id': employee.id,
                'firstName': employee.firstName,
                'lastName': employee.lastName,
                'email': employee.email,
                'department': employee.department,
                'salary': float(employee.salary)
            }, status=201)
        except ValidationError as e:
            return JsonResponse({'error': e.message_dict}, status=400)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)

@csrf_exempt
def employee_detail_api(request, employee_id):
    try:
        if request.method == 'GET':
            employee = EmployeeService.get_employee_by_id(employee_id)
            return JsonResponse({
                'id': employee.id,
                'firstName': employee.firstName,
                'lastName': employee.lastName,
                'email': employee.email,
                'department': employee.department,
                'salary': float(employee.salary)
            })
        
        elif request.method == 'PUT':
            data = json.loads(request.body)
            employee = EmployeeService.update_employee(employee_id, data)
            return JsonResponse({
                'id': employee.id,
                'firstName': employee.firstName,
                'lastName': employee.lastName,
                'email': employee.email,
                'department': employee.department,
                'salary': float(employee.salary)
            })
        
        elif request.method == 'DELETE':
            EmployeeService.delete_employee(employee_id)
            return JsonResponse({}, status=204)
    
    except ResourceNotFoundException as e:
        return JsonResponse({
            'timestamp': '2025-03-25T10:30:00',
            'message': str(e),
            'details': f'uri=/api/employees/{employee_id}'
        }, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=400)
    
# custom query to find by department OR salary above threshold.
def employees_by_department(request, department):
    """Custom query: Get employees by department"""
    from .repository import EmployeeRepository
    employees = EmployeeRepository.get_by_department(department)
    data = [{
        'id': emp.id,
        'firstName': emp.firstName,
        'lastName': emp.lastName,
        'email': emp.email,
        'department': emp.department,
        'salary': float(emp.salary)
    } for emp in employees]
    return JsonResponse(data, safe=False)

def employees_by_salary_above(request, threshold):
    """Custom query: Get employees with salary above threshold"""
    from .repository import EmployeeRepository
    try:
        # Convert string to float
        threshold_value = float(threshold)
        employees = EmployeeRepository.get_by_salary_above(threshold_value)
        data = [{
            'id': emp.id,
            'firstName': emp.firstName,
            'lastName': emp.lastName,
            'email': emp.email,
            'department': emp.department,
            'salary': float(emp.salary)
        } for emp in employees]
        return JsonResponse(data, safe=False)
    except ValueError:
        return JsonResponse({'error': 'Invalid salary threshold'}, status=400)