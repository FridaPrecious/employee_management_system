from django.db import models
from django.core.validators import MinValueValidator, EmailValidator
from django.core.exceptions import ValidationError
import re

def validate_email_comprehensive(value):
    """
    Comprehensive email validation - catches format errors AND common typos
    """
    #  Basic format validation 
    email_validator = EmailValidator()
    try:
        email_validator(value)
    except ValidationError:
        raise ValidationError('Please enter a valid email address (e.g., name@domain.com)')
    
    #  Enhance validation for common typos 
    local_part, domain = value.split('@')
    domain_lower = domain.lower()
    
    # Common email domains and their typos
    common_domains = {
        'gmail.com': ['gmai.com', 'gamil.com', 'gmial.com', 'gmaiil.com', 'gmail.co', 'gmail.cm', 'gmal.com'],
        'yahoo.com': ['yaho.com', 'yahooo.com', 'yahho.com', 'yhoo.com', 'yahoo.co', 'yahoo.cm'],
        'hotmail.com': ['hotmal.com', 'hotmail.co', 'hotmail.cm', 'hotmai.com', 'hotmil.com'],
        'outlook.com': ['outlok.com', 'outllok.com', 'outook.com', 'outlook.co'],
        'icloud.com': ['icloud.co', 'icould.com', 'icloud.cm'],
        'aol.com': ['aol.co', 'aoll.com', 'aol.cm']
    }
    
    # Check for typos in common domains
    for correct_domain, typos in common_domains.items():
        if domain_lower in typos:
            raise ValidationError(
                f'Did you mean {correct_domain}? (You entered: {domain})'
            )
    
    # Check for common patterns in Gmail typos specifically
    if 'gmail' in domain_lower and domain_lower != 'gmail.com':
        if 'gmaiil' in domain_lower:
            raise ValidationError('Did you mean gmail.com? (You have an extra "i" in "gmaiil")')
        elif 'gmial' in domain_lower:
            raise ValidationError('Did you mean gmail.com? (You swapped "i" and "a" in "gmial")')
        elif 'gamil' in domain_lower:
            raise ValidationError('Did you mean gmail.com? (You have "gamil" instead of "gmail")')
        elif not domain_lower.endswith('.com'):
            raise ValidationError('Gmail addresses should end with .com')
    
    # Check for obvious domain errors
    if '.' not in domain:
        raise ValidationError(f'Email domain "{domain}" is missing a dot (e.g., domain.com)')
    
    if domain_lower.startswith('.') or domain_lower.endswith('.'):
        raise ValidationError('Email domain cannot start or end with a dot')
    
    return value

class Employee(models.Model):
    id = models.AutoField(primary_key=True)
    firstName = models.CharField(max_length=100)
    lastName = models.CharField(max_length=100)
    email = models.EmailField(
        unique=True,
        validators=[validate_email_comprehensive]
    )
    department = models.CharField(max_length=100)
    salary = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        validators=[MinValueValidator(0.01)]
    )
    
    def clean(self):
        if self.salary <= 0:
            raise ValidationError({'salary': 'Salary must be greater than 0'})
        # Comprehensive email validation
        if self.email:
            validate_email_comprehensive(self.email)
    
    def __str__(self):
        return f"{self.firstName} {self.lastName}"