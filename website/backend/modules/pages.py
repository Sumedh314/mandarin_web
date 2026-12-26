from flask import Blueprint, render_template, redirect, url_for
from flask_jwt_extended import jwt_required


pages_bp = Blueprint('pages', __name__)


@pages_bp.get('/')
def redirect_to_practice():
    """Redirect user to practice page if no path"""
    return redirect(url_for('pages.practice'))


@pages_bp.get('/practice')
@jwt_required()
def practice():
    """Home page for site"""
    return render_template('practice.html')


@pages_bp.get('/analytics')
@jwt_required()
def analytics():
    """Page to show user's analytics"""
    return render_template('analytics.html')


@pages_bp.get('/dictionary')
@jwt_required()
def dictionary():
    """Page to show the dictionary"""
    return render_template('dictionary.html')