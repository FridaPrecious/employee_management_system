from django.contrib import admin
from django.urls import path
from django.views.generic import TemplateView
from employees import views

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', views.index, name='index'),
    path('offline/', TemplateView.as_view(template_name='offline.html'), name='offline'),
    path('api/employees', views.employees_api, name='employees_api'),
    path('api/employees/<int:employee_id>', views.employee_detail_api, name='employee_detail'),
    path('api/employees/department/<str:department>', views.employees_by_department, name='employees_by_department'),
    path('api/employees/salary-above/<str:threshold>', views.employees_by_salary_above, name='employees_by_salary_above'),
]