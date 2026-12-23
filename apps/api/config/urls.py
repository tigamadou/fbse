from django.urls import include, path

from config.decouverte import modules_des_apps

urlpatterns = [path("api/v1/", include(module)) for module in modules_des_apps("urls")]
