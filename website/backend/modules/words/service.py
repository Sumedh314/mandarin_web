import os
import unicodedata

import requests
from sqlalchemy.orm import Session
import jieba
from pypinyin import lazy_pinyin, Style

from backend.models import Word, WordForm, LearningWord
import backend.modules.words.repository as repository
# from config import translator


def add_all_new_words(session: Session, user_id: int, word_texts: list[str]):
    """Add new Word and LearningWord objects.
    
    First creates Word objects that do not already exist. Then, creates
    new LearningWord objects from the same list that the user has not
    seen before.
    
    Arguments:
        session (sqlalchemy.orm.Session): The database session.
        word_texts (list[str]): A list of words written in Mandarin.
    
    Returns:
        dict[str, int]: A dictionary with keys being word texts and
            values being the IDs of new learning words that were added.
    """
    add_new_words(session, set(word_texts))
    existing_learning_word_texts = repository.get_existing_learning_word_texts_in_list(
        session,
        user_id,
        word_texts
    )
    print(existing_learning_word_texts)
    if len(existing_learning_word_texts) == len(set(word_texts)):
        return []
    new_learning_word_texts = list(set(word_texts) - set(existing_learning_word_texts))
    corresponding_word_ids = repository.get_word_ids_by_texts(
        session,
        new_learning_word_texts
    )
    print(new_learning_word_texts, corresponding_word_ids)
    new_learning_words = add_learning_words(session, user_id, corresponding_word_ids)
    return [word.id for word in new_learning_words]


def add_new_words(session: Session, word_texts: list[str]):
    """Add words to the database that are not already in it."""
    existing_word_texts = [
        word.text for word in repository.get_existing_words_in_list(
            session,
            word_texts
        )
    ]
    print(f'existing words: {existing_word_texts}')
    new_word_texts = list(set(word_texts) - set(existing_word_texts))
    new_words = [Word(text=word_text) for word_text in new_word_texts]
    print(f'new words: {new_word_texts}')
    repository.add_words(session, new_words)
    session.flush()
    new_word_forms = [WordForm(word_id=word.id) for word in new_words]
    repository.add_word_forms(session, new_word_forms)
    session.commit()
    return new_words


def update_word(session: Session, word_id: int, data: dict):
    """Update a word with new data."""
    word = repository.get_word_by_id(session, word_id)
    for key, value in data.items():
        setattr(word, key, value)
    session.commit()
    return word


def add_learning_words(session: Session, user_id: int, word_ids: list[int]):
    """Add learning words to the database for a specific user."""
    learning_words = [
        LearningWord(user_id=user_id, word_id=word_id)
        for word_id in word_ids
    ]
    repository.add_learning_words(session, learning_words)
    session.commit()
    return learning_words


def update_learning_word(session: Session, learning_word_id: int, data: dict):
    """Update a learning word with new data."""
    learning_word = repository.get_learning_word_by_id(session, learning_word_id)
    for key, value in data.items():
        setattr(learning_word, key, value)
    session.commit()
    return learning_word


def get_learning_word_ids(session: Session, user_id: int, word_texts: list[str]):
    """Get the IDs of a list of learning words."""
    words = repository.get_learning_word_ids(session, user_id, word_texts)
    ids = {word[0]: word[1] for word in words}
    print(word_texts)
    print('asdf')
    print(ids)
    return ids


def get_learning_word_data(session: Session, learning_word_id: int):
    """Get all the data for a learning word."""
    learning_word = repository.get_learning_word_by_id(session, learning_word_id)
    original_word_data = get_word_data(session, learning_word.original_word.id)
    learning_word_user_data = {
        'proficiency': learning_word.proficiency,
        'times_clicked': learning_word.times_clicked,
        'saved': learning_word.saved
    }
    return learning_word_user_data | original_word_data


def get_word_data(session: Session, word_id: int):
    """Get all the data for a word."""
    word = repository.get_word_by_id(session, word_id)

    return {
        'id': word.id,
        'text': word.text,
        'radical': word.radical,
        'hsk_old_level': word.hsk_old_level,
        'hsk_new_level': word.hsk_new_level,
        'frequency': word.frequency,
        'parts_of_speech': word.parts_of_speech,
        'forms': [
            {
                'traditional': form.traditional,
                'pinyin': form.pinyin,
                'bopomofo': form.bopomofo,
                'translations': form.translations,
                'classifiers': form.classifiers
            }
            for form in word.forms
        ]
    }


def check_word_in_hsk(session: Session, word: str):
    """Check if a word is in the HSK standard."""
    return repository.get_word_ids_by_texts(session, [word]) != []


def get_proficiency_levels(session: Session, learning_word_ids: list[int]):
    """Get the proficiency levels of a list of learning word IDs."""
    proficiency_levels = repository.get_proficiency_levels(session, learning_word_ids)
    return {word[0]: word[1] for word in proficiency_levels}


def calculate_new_proficiency_levels(
    session: Session,
    previous_word_ids: list[int],
    current_word_id: int | None
):
    """Calculates what the new proficiency levels should be.
    
    For previous words, if the previous proficiency was zero, the new
    proficiency is set to three. Otherwise, the proficiency increases
    by one (unless it was already three).
    
    For the optional current word, if the previous proficiency was
    zero, the new proficiency is set to one. Otherwise, the
    proficiency decreases by one if it was previously greater than one.
    
    Arguments:
        session (sqlalchemy.orm.Session): The database session.
        previous_word_ids (list[int]): The IDs of the words between the
            last word the user clicked on and the current word.
        current_word_id (int): The ID of the word the user just clicked
            on.
    
    Returns:
        dict[int, int]: A dictionary with the keys being the word
            IDs and the values being the new proficiency levels.
    """
    previous_words_proficiency_levels_by_id = get_proficiency_levels(
        session,
        previous_word_ids
    )

    new_proficiency_levels = {}
    for id, proficiency in previous_words_proficiency_levels_by_id.items():
        if proficiency == 0:
            proficiency = 3
        elif proficiency < 3:
            proficiency += 1
        new_proficiency_levels[id] = proficiency
    
    if current_word_id is not None:
        current_word_proficiency_level_by_id = get_proficiency_levels(
            session,
            [current_word_id]
        )
        proficiency = current_word_proficiency_level_by_id[current_word_id]
        if proficiency == 0:
            proficiency = 1
        elif proficiency > 1:
            proficiency -= 1
        new_proficiency_levels[current_word_id] = proficiency

    return new_proficiency_levels


def update_proficiency_levels(session: Session, proficiency_levels: dict[int, int]):
    """Update the proficiency levels of a list of words."""
    repository.update_proficiency_levels(session, proficiency_levels)
    session.commit()
    return proficiency_levels


def calculate_and_update_proficiency_levels(
    session: Session,
    previous_word_ids: list[int],
    current_word_id: int | None
):
    """Calculate and update new proficiency levels."""
    new_proficiency_levels = calculate_new_proficiency_levels(
        session,
        previous_word_ids,
        current_word_id
    )
    update_proficiency_levels(session, new_proficiency_levels)
    session.commit()
    return new_proficiency_levels


def toggle_word_saved(session: Session, learning_word_id: int):
    """Toggle the saved status of a word."""
    learning_word = repository.get_learning_word_by_id(session, learning_word_id)
    learning_word.saved = not learning_word.saved
    session.commit()
    return learning_word.saved


def get_low_words(session: Session, user_id: int, threshold: int):
    """Get words that have fewer than the given amount of sentences."""
    return repository.get_low_words(session, user_id, threshold)


def get_times_clicked(session: Session, learning_word_id: int):
    """Get the times clicked for a learning word."""
    learning_word = repository.get_learning_word_by_id(session, learning_word_id)
    return learning_word.times_clicked


def increment_times_clicked(session: Session, learning_word_id: int):
    """Increment the times clicked for a learning word."""
    learning_word = repository.get_learning_word_by_id(session, learning_word_id)
    learning_word.times_clicked += 1
    session.commit()
    return learning_word.times_clicked


def calculate_hsk_percentage(
    session: Session,
    user_id: int,
    hsk_standard: str,
    hsk_level: int,
    proficiency_levels: list[int]
):
    """Get percentage of words at a proficiency for an HSK level."""
    select_words_count = repository.get_hsk_levels_count(
        session,
        user_id,
        hsk_standard,
        hsk_level,
        proficiency_levels
    )
    total_words_count = repository.get_total_hsk_words_count(
        session,
        hsk_standard,
        hsk_level
    )

    return select_words_count / total_words_count * 100


def calculate_all_hsk_percentages(session: Session, user_id: int):
    """Get the percentages of words by HSK level and proficiency."""
    hsk_percentages = {}
    for hsk_standard in ['old', 'new']:
        hsk_percentages[hsk_standard] = {}
        for hsk_level in range(1, 7 if hsk_standard == 'old' else 8):
            hsk_percentages[hsk_standard][hsk_level] = {}
            for block, levels in {'learning': [1, 2], 'mastered': [3]}.items():
                percentage = calculate_hsk_percentage(
                    session,
                    user_id,
                    hsk_standard,
                    hsk_level,
                    levels
                )
                hsk_percentages[hsk_standard][hsk_level][block] = percentage
            hsk_percentages[hsk_standard][hsk_level]['total'] = (
                hsk_percentages[hsk_standard][hsk_level]['learning'] +
                hsk_percentages[hsk_standard][hsk_level]['mastered']
            )

    return hsk_percentages


# TODO: Maybe make this function more readable
def get_words_and_data_by_hsk_level(
    session: Session,
    user_id: int,
    hsk_standard: str,
    hsk_level: int
):
    """Get a list of words and user data by their HSK level."""
    results = repository.get_words_and_data_by_hsk_level(
        session,
        user_id,
        hsk_standard,
        hsk_level
    )

    data: dict[str, dict[str, list]] = {}
    for row in results:
        word = row['text']
        word_data = data.setdefault(word, {})
        for column, value in row.items():
            if column != 'text':
                word_data.setdefault(column, []).append(value)

    words = [
        {'text': word, **word_data}
        for word, word_data in data.items()
    ]

    return sorted(
        words,
        key=lambda word: ''.join(
            character
            for character in unicodedata.normalize('NFD', word['pinyin'][0]).lower()
            if not unicodedata.combining(character)
        )
    )


# LANGUAGE PROCESSING


def segment_text(text: str | list[str]) -> list[str] | list[list[str]]:
    """Segment Chinese text using the Jieba library.
    
    If a single string is provided, simply returns the string segmented
    into individual words. If a list of strings is provided, returns a
    list of lists of segmented text.
    
    Arguments:
        text: (str | list[str]): String of Mandarin text or list of
            strings of Mandarin text to be segmented
    
    Returns
        list[str] | list[list[str]]: Segmented text.
    """
    if isinstance(text, list):
        return [list(jieba.cut(item, HMM=False)) for item in text]
    return list(jieba.cut(text, HMM=False))
    # return jieba.lcut(text)


def get_new_pinyin(text: str, context: str | None = None) -> str:
    """Use the pypinyin library to get the pinyin of text.
    
    If context surrounding the text is provided, pypinyin is used to
    find the pinyin representation of the text within the specific
    context.
    
    Arguments:
        text (str): Mandarin text to get the pinyin representation of.
        context (str | None = None): Optional text surrounding and
            including the target text.
    
    Returns:
        str: A string with no spaces representing the pinyin of the
            given text.
    """
    source = context or text
    
    pinyin_list = lazy_pinyin(source, style=Style.TONE, neutral_tone_with_five=True)
    
    if context:
        index = context.index(text)
        pinyin_list = pinyin_list[index : index + len(text) + 1]
        
    return ''.join(pinyin_list)


async def get_new_translation(text: str):
    """Translate a piece of Mandarin text with Google Translate."""
    password = os.getenv('RASPBERRY_PI_PASSWORD')
    translation_response = (
        requests.post(
            (
                f'{os.getenv("RASPBERRY_PI_TRANSLATE_URL")}'
                f'{text}?'
            ),
            json={'password': password}
        )
    )
    return translation_response.text