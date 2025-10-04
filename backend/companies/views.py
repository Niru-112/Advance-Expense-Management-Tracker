from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Company
from .serializers import CompanySerializer
import requests


class CompanyViewSet(viewsets.ModelViewSet):
    queryset = Company.objects.all()
    serializer_class = CompanySerializer

    @action(detail=False, methods=['get'])
    def countries(self, request):
        """Get list of countries with their currencies"""
        try:
            response = requests.get('https://restcountries.com/v3.1/all?fields=name,currencies')
            if response.status_code == 200:
                countries_data = response.json()
                countries = []
                for country in countries_data:
                    country_name = country['name']['common']
                    currencies = list(country.get('currencies', {}).keys())
                    if currencies:
                        countries.append({
                            'name': country_name,
                            'currencies': currencies,
                            'primary_currency': currencies[0]
                        })
                return Response(countries)
            else:
                return Response({'error': 'Failed to fetch countries'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
